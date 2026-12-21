import {
  BadRequestException,
  ConflictException,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  NotFoundException,
  Optional,
} from '@nestjs/common';
import type { InquiryType } from '../generated/prisma/enums.js';
import type { CreateContactInquiryDto, CreateInjectionInquiryDto, CreateMaterialInquiryDto, CreateProductInquiryDto, InquiryListQueryDto } from './dto/inquiry.dto.js';
import { INQUIRY_REPOSITORY, type DuplicateInquiryCriteria, type InquiryRepository } from './inquiry.repository.js';
import { NotificationService } from '../notifications/notifications.service.js';
import type { CustomerInquiry } from './inquiry.types.js';

const requiredMin = (value: string, label: string, minLength = 1) => {
  const normalized = value.trim();
  if (!normalized) throw new BadRequestException(`${label} الزامی است.`);
  if (normalized.length < minLength) {
    throw new BadRequestException(`${label} باید حداقل ${minLength.toLocaleString('fa-IR')} نویسه باشد.`);
  }
  return normalized;
};

const DUPLICATE_WINDOW_MS = 5 * 60 * 1000;

@Injectable()
export class InquiryService {
  private readonly rateBuckets = new Map<string, { count: number; resetAt: number }>();

  constructor(
    @Inject(INQUIRY_REPOSITORY) private readonly inquiries: InquiryRepository,
    @Optional() private readonly notifications?: NotificationService,
  ) {}

  private rateLimitConfig() {
    const windowSeconds = Number(process.env.INQUIRY_RATE_WINDOW_SECONDS) || 600;
    const perUser = Number(process.env.INQUIRY_RATE_LIMIT_PER_USER) || 8;
    const perIp = Number(process.env.INQUIRY_RATE_LIMIT_PER_IP) || 30;
    return { windowMs: windowSeconds * 1000, perUser, perIp };
  }

  private checkWindowLimit(key: string, limit: number, windowMs: number): boolean {
    const now = Date.now();
    const bucket = this.rateBuckets.get(key);
    if (!bucket || bucket.resetAt <= now) {
      this.rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
      return true;
    }
    if (bucket.count >= limit) return false;
    bucket.count += 1;
    return true;
  }

  private async guardSubmission(
    ownerId: string,
    type: InquiryType,
    ip: string,
    meta: { idempotencyKey?: string; website?: string },
  ): Promise<CustomerInquiry | null> {
    if (meta.website?.trim()) {
      await this.inquiries.recordSuspiciousEvent('INQUIRY_SPAM_BLOCKED', ownerId, { reason: 'honeypot', type }).catch(() => {});
      throw new BadRequestException({ code: 'INQUIRY_INVALID_SUBMISSION', message: 'ارسال درخواست معتبر نیست.' });
    }

    const idempotencyKey = meta.idempotencyKey?.trim();
    if (idempotencyKey) {
      const existing = await this.inquiries.findByIdempotencyKey(ownerId, idempotencyKey);
      if (existing) return existing;
    }

    const { windowMs, perUser, perIp } = this.rateLimitConfig();
    if (!this.checkWindowLimit(`user:${ownerId}`, perUser, windowMs)) {
      await this.inquiries.recordSuspiciousEvent('INQUIRY_RATE_LIMITED', ownerId, { type, scope: 'user' }).catch(() => {});
      throw new HttpException(
        {
          code: 'INQUIRY_RATE_LIMITED',
          message: 'تعداد درخواست‌های ثبت‌شده در بازه کوتاه به سقف مجاز رسیده است. چند دقیقه بعد دوباره تلاش کنید.',
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    if (ip && ip !== 'unknown' && !this.checkWindowLimit(`ip:${ip}`, perIp, windowMs)) {
      await this.inquiries.recordSuspiciousEvent('INQUIRY_RATE_LIMITED', ownerId, { type, scope: 'ip' }).catch(() => {});
      throw new HttpException(
        {
          code: 'INQUIRY_RATE_LIMITED',
          message: 'تعداد درخواست‌ها از این نشانی در بازه کوتاه زیاد است. لطفاً کمی بعد دوباره تلاش کنید.',
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    return null;
  }

  private async rejectRecentDuplicate(ownerId: string, criteria: Omit<DuplicateInquiryCriteria, 'since'>) {
    const existing = await this.inquiries.findRecentDuplicate(ownerId, {
      ...criteria,
      since: new Date(Date.now() - DUPLICATE_WINDOW_MS),
    });
    if (!existing) return;
    await this.inquiries.recordSuspiciousEvent('INQUIRY_DUPLICATE_BLOCKED', ownerId, {
      type: criteria.type,
      existingInquiryId: existing.id,
    }).catch(() => {});
    throw new ConflictException({
      code: 'INQUIRY_DUPLICATE_RECENT',
      message: 'درخواست مشابهی دقایقی پیش برای شما ثبت شده است. می‌توانید آن را در بخش «درخواست‌های من» پیگیری کنید.',
      existingInquiryId: existing.id,
      trackingCode: existing.trackingCode,
    });
  }

  private notifyCreated(created: CustomerInquiry) {
    if (this.notifications) {
      this.notifications
        .notifyInquiryCreated({
          inquiryId: created.id,
          trackingNumber: created.trackingCode ?? created.id,
          type: created.type,
          customerName: 'کاربر ترنج پلاستیک',
          customerMobile: '',
        })
        .catch(() => {});
    }
  }

  async createProduct(ownerId: string, dto: CreateProductInquiryDto, ip = 'unknown') {
    const replay = await this.guardSubmission(ownerId, 'PRODUCT', ip, dto);
    if (replay) return replay;

    const product = await this.inquiries.findPublishedProduct(dto.productId);
    if (!product) throw new BadRequestException('محصول انتخاب‌شده برای استعلام در دسترس نیست.');
    if (dto.categoryId && product.categoryId && dto.categoryId !== product.categoryId) {
      throw new BadRequestException('محصول انتخاب‌شده با دسته‌بندی مطابقت ندارد.');
    }

    await this.rejectRecentDuplicate(ownerId, {
      type: 'PRODUCT',
      productId: product.id,
      approximateQuantity: dto.approximateQuantity?.trim() || null,
      description: dto.description?.trim() || null,
    });

    const result = await this.inquiries.create(ownerId, {
      type: 'PRODUCT',
      ...dto,
      idempotencyKey: dto.idempotencyKey?.trim() || undefined,
      productId: product.id,
      categoryId: product.categoryId ?? dto.categoryId ?? undefined,
      catalogItemName: product.name,
    });
    this.notifyCreated(result);
    return result;
  }

  async createInjection(ownerId: string, dto: CreateInjectionInquiryDto, ip = 'unknown') {
    const replay = await this.guardSubmission(ownerId, 'INJECTION_SERVICE', ip, dto);
    if (replay) return replay;

    const partDescription = requiredMin(dto.partDescription, 'شرح قطعه', 5);
    const service = dto.injectionServiceId ? await this.inquiries.findPublishedService(dto.injectionServiceId) : null;
    if (dto.injectionServiceId && !service) throw new BadRequestException('خدمت انتخاب‌شده برای درخواست در دسترس نیست.');

    await this.rejectRecentDuplicate(ownerId, {
      type: 'INJECTION_SERVICE',
      injectionServiceId: service?.id ?? dto.injectionServiceId ?? null,
      partDescription,
      approximateQuantity: dto.approximateQuantity?.trim() || null,
      description: dto.description?.trim() || null,
    });

    const result = await this.inquiries.create(ownerId, {
      type: 'INJECTION_SERVICE',
      ...dto,
      idempotencyKey: dto.idempotencyKey?.trim() || undefined,
      partDescription,
      catalogItemName: service?.name,
    });
    this.notifyCreated(result);
    return result;
  }

  async createMaterial(ownerId: string, dto: CreateMaterialInquiryDto, ip = 'unknown') {
    const replay = await this.guardSubmission(ownerId, 'MATERIAL', ip, dto);
    if (replay) return replay;

    const polymerName = requiredMin(dto.polymerName, 'نام ماده یا پلیمر', 2);
    const material = dto.materialId ? await this.inquiries.findPublishedMaterial(dto.materialId) : null;
    if (dto.materialId && !material) throw new BadRequestException('ماده انتخاب‌شده برای درخواست در دسترس نیست.');

    await this.rejectRecentDuplicate(ownerId, {
      type: 'MATERIAL',
      materialId: material?.id ?? dto.materialId ?? null,
      materialRequestKind: dto.materialRequestKind,
      polymerName,
      approximateQuantity: dto.approximateQuantity?.trim() || null,
      description: dto.description?.trim() || null,
    });

    const result = await this.inquiries.create(ownerId, {
      type: 'MATERIAL',
      ...dto,
      idempotencyKey: dto.idempotencyKey?.trim() || undefined,
      polymerName,
      catalogItemName: material?.name,
    });
    this.notifyCreated(result);
    return result;
  }

  async createContact(ownerId: string, dto: CreateContactInquiryDto, ip = 'unknown') {
    const replay = await this.guardSubmission(ownerId, 'GENERAL_CONTACT', ip, dto);
    if (replay) return replay;

    const description = requiredMin(dto.description, 'متن درخواست', 10);
    await this.rejectRecentDuplicate(ownerId, {
      type: 'GENERAL_CONTACT',
      description,
    });

    const result = await this.inquiries.create(ownerId, {
      type: 'GENERAL_CONTACT',
      idempotencyKey: dto.idempotencyKey?.trim() || undefined,
      description,
    });
    this.notifyCreated(result);
    return result;
  }

  list(ownerId: string, query: InquiryListQueryDto) {
    return this.inquiries.list(ownerId, query);
  }

  summary(ownerId: string) {
    return this.inquiries.summary(ownerId);
  }

  async get(ownerId: string, id: string) {
    const inquiry = await this.inquiries.getOwned(ownerId, id);
    if (!inquiry) throw new NotFoundException('درخواست پیدا نشد.');
    return inquiry;
  }

  async addMessage(ownerId: string, id: string, text: string) {
    const normalized = text.trim();
    if (!normalized) throw new BadRequestException({ code: 'INQUIRY_INVALID_MESSAGE', message: 'متن پیام نمی‌تواند خالی باشد.' });
    const result = await this.inquiries.customerAddMessage(ownerId, id, normalized, ownerId);
    if (result.kind === 'ok') return result.inquiry;
    if (result.kind === 'not_found') throw new NotFoundException('درخواست پیدا نشد.');
    if (result.kind === 'version_conflict') throw new ConflictException({ code: 'INQUIRY_VERSION_CONFLICT', message: 'درخواست هم‌زمان تغییر کرده است؛ صفحه را تازه‌سازی کنید.' });
    throw new ConflictException({ code: 'INQUIRY_MESSAGE_NOT_ALLOWED', message: 'ارسال پیام برای این درخواست مجاز نیست.' });
  }
}
