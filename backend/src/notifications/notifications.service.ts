import { ConflictException, Inject, Injectable, Logger, NotFoundException, Optional } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service.js';
import {
  SMS_PROVIDER,
  maskPhone,
  normalizeIranMobile,
  parseMobileList,
  type SmsProvider,
  type SmsTemplateKind,
} from './sms/sms.types.js';

export interface NotifyInquiryCreatedOptions {
  inquiryId: string;
  trackingNumber?: string;
  type: string;
  customerName: string;
  customerMobile: string;
}

export interface NotifyQuotationIssuedOptions {
  inquiryId: string;
  quotationNumber: string | number;
  customerMobile: string;
  customerName: string;
}

export interface NotifyInquiryMessageOptions {
  inquiryId: string;
  customerMobile: string;
  customerName: string;
  senderRole: string;
}

export interface NotifyPasswordResetOtpOptions {
  mobile: string;
  otpCode: string;
  expiresInMinutes: number;
}

const INQUIRY_TYPE_LABELS: Record<string, string> = {
  PRODUCT: 'محصول',
  INJECTION: 'خدمات تزریق',
  MATERIAL: 'مواد اولیه',
  CONTACT: 'تماس عمومی',
};

const MAX_AUTO_ATTEMPTS = 5;

function sanitizeError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err || 'خطای نامشخص در ارسال اعلان');
  return raw.slice(0, 300);
}

@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);

  constructor(
    @Inject(SMS_PROVIDER) private readonly smsProvider: SmsProvider,
    @Optional() private readonly prisma?: PrismaService,
  ) {}

  private get providerName(): string {
    return this.smsProvider.name || 'unknown';
  }

  private async resolveAdminMobiles(): Promise<string[]> {
    const raw = process.env.ADMIN_NOTIFICATION_MOBILE || process.env.BOOTSTRAP_ADMIN_MOBILE || '';
    const merged = new Set<string>(parseMobileList(raw));

    if (this.prisma?.user?.findMany) {
      try {
        const staffUsers = await this.prisma.user.findMany({
          where: {
            status: 'ACTIVE',
            role: { in: ['ADMIN', 'SALES'] },
          },
          select: { mobile: true },
        });
        for (const staff of staffUsers) {
          const normalized = normalizeIranMobile(staff.mobile);
          if (normalized) merged.add(normalized);
        }
      } catch (err: unknown) {
        this.logger.warn(`Failed to load admin/sales mobiles from database: ${sanitizeError(err)}`);
      }
    }

    if (merged.size > 0) return Array.from(merged);
    return process.env.NODE_ENV === 'production' ? [] : ['09120000000'];
  }

  private async resolveInquiryOwner(inquiryId: string, fallbackName: string, fallbackMobile: string) {
    if (!this.prisma || (fallbackMobile && normalizeIranMobile(fallbackMobile))) {
      return {
        customerName: fallbackName || 'کاربر',
        customerMobile: fallbackMobile,
      };
    }

    try {
      const record = await this.prisma.inquiry.findUnique({
        where: { id: inquiryId },
        select: {
          trackingCode: true,
          owner: {
            select: {
              displayName: true,
              mobile: true,
            },
          },
        },
      });
      if (!record) {
        return { customerName: fallbackName || 'کاربر', customerMobile: fallbackMobile };
      }
      return {
        customerName: record.owner.displayName || fallbackName || 'کاربر',
        customerMobile: record.owner.mobile || fallbackMobile,
        trackingCode: record.trackingCode ?? undefined,
      };
    } catch (err: unknown) {
      this.logger.warn(`Failed to resolve inquiry owner for ${inquiryId}: ${sanitizeError(err)}`);
      return { customerName: fallbackName || 'کاربر', customerMobile: fallbackMobile };
    }
  }

  private async createAdminNotificationSafe(params: {
    inquiryId: string;
    trackingCode: string;
    type: string;
    customerName: string;
  }): Promise<void> {
    if (!this.prisma) return;
    const dedupeKey = `admin-notif:inquiry:${params.inquiryId}`;
    const typeLabel = INQUIRY_TYPE_LABELS[params.type] ?? params.type;
    try {
      await this.prisma.adminNotification.upsert({
        where: { dedupeKey },
        create: {
          inquiryId: params.inquiryId,
          kind: 'INQUIRY_CREATED',
          title: `استعلام جدید (${params.trackingCode})`,
          body: `درخواست ${typeLabel} توسط ${params.customerName || 'مشتری'} ثبت شد.`,
          href: `/admin/inquiries/${params.inquiryId}`,
          dedupeKey,
        },
        update: {},
      });
    } catch (err: unknown) {
      this.logger.error(`Error creating admin notification for ${params.inquiryId}: ${sanitizeError(err)}`);
    }
  }

  private async dispatchWithTracking(params: {
    inquiryId?: string;
    template: SmsTemplateKind;
    to: string;
    tokens: Record<string, string>;
    dedupeKey?: string;
    persistTokens?: boolean;
  }): Promise<void> {
    const now = new Date();
    const masked = maskPhone(params.to);
    const shouldPersist = Boolean(this.prisma && params.dedupeKey);
    let deliveryId: string | undefined;

    if (shouldPersist && this.prisma && params.dedupeKey) {
      try {
        const existing = await this.prisma.notificationDelivery.findUnique({
          where: { dedupeKey: params.dedupeKey },
          select: { id: true, status: true, attemptCount: true },
        });
        if (existing) {
          if (existing.status === 'SENT' || existing.status === 'SKIPPED') {
            return;
          }
          if (existing.attemptCount >= MAX_AUTO_ATTEMPTS) {
            return;
          }
          deliveryId = existing.id;
          await this.prisma.notificationDelivery.update({
            where: { id: existing.id },
            data: {
              status: 'PENDING',
              attemptCount: { increment: 1 },
              lastAttemptAt: now,
              provider: this.providerName,
            },
          });
        } else {
          const created = await this.prisma.notificationDelivery.create({
            data: {
              inquiryId: params.inquiryId ?? null,
              channel: 'SMS',
              template: params.template,
              recipient: params.to,
              recipientMasked: masked,
              provider: this.providerName,
              status: 'PENDING',
              attemptCount: 1,
              dedupeKey: params.dedupeKey,
              payload: params.persistTokens === false ? {} : params.tokens,
              lastAttemptAt: now,
            },
            select: { id: true },
          });
          deliveryId = created.id;
        }
      } catch (err: unknown) {
        this.logger.warn(`Delivery log persistence failed for ${params.template}: ${sanitizeError(err)}`);
      }
    }

    try {
      const receipt = await this.smsProvider.send({
        to: params.to,
        template: params.template,
        tokens: params.tokens,
      });

      if (deliveryId && this.prisma) {
        if (receipt.success) {
          await this.prisma.notificationDelivery.update({
            where: { id: deliveryId },
            data: {
              status: 'SENT',
              provider: receipt.provider || this.providerName,
              providerMessageId: receipt.messageId ?? null,
              lastError: null,
              sentAt: new Date(),
            },
          });
        } else {
          await this.prisma.notificationDelivery.update({
            where: { id: deliveryId },
            data: {
              status: 'FAILED',
              provider: receipt.provider || this.providerName,
              lastError: sanitizeError(receipt.error || 'ارسال پیامک ناموفق بود.'),
            },
          });
        }
      }
    } catch (err: unknown) {
      const errorText = sanitizeError(err);
      this.logger.error(`Error sending ${params.template} notification to ${masked}: ${errorText}`);
      if (deliveryId && this.prisma) {
        await this.prisma.notificationDelivery
          .update({
            where: { id: deliveryId },
            data: {
              status: 'FAILED',
              lastError: errorText,
            },
          })
          .catch(() => {});
      }
    }
  }

  /**
   * Create an in-panel admin notification and send customer + admin SMS after an inquiry is created.
   * Failures are isolated and never thrown back into inquiry creation.
   */
  async notifyInquiryCreated(options: NotifyInquiryCreatedOptions): Promise<void> {
    const owner = await this.resolveInquiryOwner(
      options.inquiryId,
      options.customerName,
      options.customerMobile,
    );
    const trackingCode = options.trackingNumber || ('trackingCode' in owner && owner.trackingCode) || options.inquiryId;
    const customerName = owner.customerName || 'کاربر';
    const customerMobile = normalizeIranMobile(owner.customerMobile);

    await this.createAdminNotificationSafe({
      inquiryId: options.inquiryId,
      trackingCode,
      type: options.type,
      customerName,
    });

    if (customerMobile) {
      await this.dispatchWithTracking({
        inquiryId: options.inquiryId,
        template: 'INQUIRY_CREATED_CUSTOMER',
        to: customerMobile,
        dedupeKey: `sms:inquiry:${options.inquiryId}:INQUIRY_CREATED_CUSTOMER:${customerMobile}`,
        tokens: {
          inquiryId: options.inquiryId,
          trackingNumber: trackingCode,
          customer: customerName,
        },
      });
    } else if (owner.customerMobile) {
      this.logger.warn(
        `Could not send customer inquiry SMS: mobile ${maskPhone(owner.customerMobile)} is invalid.`,
      );
    }

    const adminMobiles = await this.resolveAdminMobiles();
    if (adminMobiles.length === 0) {
      this.logger.warn('Could not send inquiry created SMS: no valid ADMIN_NOTIFICATION_MOBILE configured.');
      return;
    }

    const typeLabel = INQUIRY_TYPE_LABELS[options.type] ?? options.type;
    for (const adminMobile of adminMobiles) {
      await this.dispatchWithTracking({
        inquiryId: options.inquiryId,
        template: 'INQUIRY_CREATED_ADMIN',
        to: adminMobile,
        dedupeKey: `sms:inquiry:${options.inquiryId}:INQUIRY_CREATED_ADMIN:${adminMobile}`,
        tokens: {
          inquiryId: options.inquiryId,
          trackingNumber: trackingCode,
          type: typeLabel,
          customer: customerName,
          mobile: customerMobile ? maskPhone(customerMobile) : 'نامشخص',
        },
      });
    }
  }

  /**
   * Alert the customer that their official quotation was issued.
   */
  async notifyQuotationIssued(options: NotifyQuotationIssuedOptions): Promise<void> {
    const customerMobile = normalizeIranMobile(options.customerMobile);

    if (!customerMobile) {
      this.logger.warn(`Could not send quotation SMS: customer mobile ${maskPhone(options.customerMobile)} is invalid.`);
      return;
    }

    await this.dispatchWithTracking({
      inquiryId: options.inquiryId,
      template: 'QUOTATION_ISSUED_CUSTOMER',
      to: customerMobile,
      dedupeKey: `sms:quotation:${options.inquiryId}:${String(options.quotationNumber)}:${customerMobile}`,
      tokens: {
        customer: options.customerName || 'مشتری گرامی',
        quotationNumber: String(options.quotationNumber),
        inquiryId: options.inquiryId,
      },
    });
  }

  /**
   * Alert the customer that a new message was posted by staff on their inquiry.
   */
  async notifyInquiryMessage(options: NotifyInquiryMessageOptions): Promise<void> {
    const customerMobile = normalizeIranMobile(options.customerMobile);

    if (!customerMobile) {
      this.logger.warn(`Could not send message SMS: customer mobile ${maskPhone(options.customerMobile)} is invalid.`);
      return;
    }

    await this.dispatchWithTracking({
      inquiryId: options.inquiryId,
      template: 'INQUIRY_MESSAGE_CUSTOMER',
      to: customerMobile,
      tokens: {
        customer: options.customerName || 'مشتری گرامی',
        inquiryId: options.inquiryId,
      },
    });
  }

  /**
   * Send a one-time verification code for passwordless login without logging or storing the raw OTP.
   */
  async notifyLoginOtp(options: NotifyPasswordResetOtpOptions): Promise<void> {
    return this.notifyPasswordResetOtp(options);
  }

  /**
   * Send a one-time verification code for password reset without logging or storing the raw OTP.
   */
  async notifyPasswordResetOtp(options: NotifyPasswordResetOtpOptions): Promise<void> {
    const recipient = normalizeIranMobile(options.mobile);

    if (!recipient) {
      this.logger.warn(`Could not send password reset OTP: mobile ${maskPhone(options.mobile)} is invalid.`);
      return;
    }

    try {
      const receipt = await this.smsProvider.send({
        to: recipient,
        template: 'PASSWORD_RESET_OTP',
        tokens: {
          code: options.otpCode,
          expiresInMinutes: String(options.expiresInMinutes),
        },
      });
      if (receipt && !receipt.success) {
        this.logger.warn(
          `OTP SMS delivery failed via provider=${receipt.provider} to ${maskPhone(recipient)}: ${sanitizeError(receipt.error ?? 'unknown error')}`,
        );
      } else if (receipt) {
        this.logger.log(
          `OTP SMS dispatched via provider=${receipt.provider} to ${maskPhone(recipient)} (messageId=${receipt.messageId ?? 'none'})`,
        );
      }
    } catch (err: unknown) {
      this.logger.error(`Error sending password reset OTP to ${maskPhone(recipient)}: ${sanitizeError(err)}`);
    }
  }

  async listAdminNotifications(limit = 30) {
    if (!this.prisma) {
      return { unreadCount: 0, notifications: [], deliveries: [] };
    }
    const safeLimit = Math.min(Math.max(1, limit), 100);
    const [unreadCount, notifications, deliveries] = await Promise.all([
      this.prisma.adminNotification.count({ where: { readAt: null } }),
      this.prisma.adminNotification.findMany({
        orderBy: { createdAt: 'desc' },
        take: safeLimit,
        select: {
          id: true,
          inquiryId: true,
          kind: true,
          title: true,
          body: true,
          href: true,
          readAt: true,
          createdAt: true,
        },
      }),
      this.prisma.notificationDelivery.findMany({
        orderBy: { createdAt: 'desc' },
        take: safeLimit,
        select: {
          id: true,
          inquiryId: true,
          channel: true,
          template: true,
          recipientMasked: true,
          provider: true,
          providerMessageId: true,
          status: true,
          attemptCount: true,
          lastError: true,
          lastAttemptAt: true,
          sentAt: true,
          createdAt: true,
        },
      }),
    ]);

    return { unreadCount, notifications, deliveries };
  }

  async markNotificationRead(id: string) {
    if (!this.prisma) throw new NotFoundException('اعلان پیدا نشد.');
    const existing = await this.prisma.adminNotification.findUnique({ where: { id }, select: { id: true, readAt: true } });
    if (!existing) throw new NotFoundException('اعلان پیدا نشد.');
    if (existing.readAt) return existing;
    return this.prisma.adminNotification.update({
      where: { id },
      data: { readAt: new Date() },
      select: { id: true, readAt: true },
    });
  }

  async markAllNotificationsRead() {
    if (!this.prisma) return { updated: 0 };
    const result = await this.prisma.adminNotification.updateMany({
      where: { readAt: null },
      data: { readAt: new Date() },
    });
    return { updated: result.count };
  }

  async retryDelivery(id: string) {
    if (!this.prisma) throw new NotFoundException('رکورد ارسال پیامک پیدا نشد.');
    const delivery = await this.prisma.notificationDelivery.findUnique({ where: { id } });
    if (!delivery) throw new NotFoundException('رکورد ارسال پیامک پیدا نشد.');

    if (delivery.status === 'SENT') {
      throw new ConflictException('این پیامک قبلاً با موفقیت ارسال شده است و امکان ارسال مجدد ندارد.');
    }
    if (delivery.status === 'PENDING') {
      throw new ConflictException('این پیامک در حال ارسال است. لطفاً کمی بعد دوباره بررسی کنید.');
    }
    if (delivery.status !== 'FAILED') {
      throw new ConflictException('این رکورد قابل ارسال مجدد نیست.');
    }

    const tokens =
      delivery.payload && typeof delivery.payload === 'object' && !Array.isArray(delivery.payload)
        ? Object.fromEntries(
            Object.entries(delivery.payload as Record<string, unknown>).map(([key, value]) => [
              key,
              String(value ?? ''),
            ]),
          )
        : {};

    await this.prisma.notificationDelivery.update({
      where: { id },
      data: {
        status: 'PENDING',
        attemptCount: { increment: 1 },
        lastAttemptAt: new Date(),
        provider: this.providerName,
      },
    });

    try {
      const receipt = await this.smsProvider.send({
        to: delivery.recipient,
        template: delivery.template as SmsTemplateKind,
        tokens,
      });

      const updated = await this.prisma.notificationDelivery.update({
        where: { id },
        data: receipt.success
          ? {
              status: 'SENT',
              provider: receipt.provider || this.providerName,
              providerMessageId: receipt.messageId ?? null,
              lastError: null,
              sentAt: new Date(),
            }
          : {
              status: 'FAILED',
              provider: receipt.provider || this.providerName,
              lastError: sanitizeError(receipt.error || 'ارسال پیامک ناموفق بود.'),
            },
        select: {
          id: true,
          inquiryId: true,
          channel: true,
          template: true,
          recipientMasked: true,
          provider: true,
          providerMessageId: true,
          status: true,
          attemptCount: true,
          lastError: true,
          lastAttemptAt: true,
          sentAt: true,
          createdAt: true,
        },
      });
      return updated;
    } catch (err: unknown) {
      const errorText = sanitizeError(err);
      return this.prisma.notificationDelivery.update({
        where: { id },
        data: {
          status: 'FAILED',
          lastError: errorText,
        },
        select: {
          id: true,
          inquiryId: true,
          channel: true,
          template: true,
          recipientMasked: true,
          provider: true,
          providerMessageId: true,
          status: true,
          attemptCount: true,
          lastError: true,
          lastAttemptAt: true,
          sentAt: true,
          createdAt: true,
        },
      });
    }
  }
}
