import { ConflictException } from '@nestjs/common';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NotificationService } from './notifications.service.js';
import { MockSmsProvider } from './sms/mock-sms.provider.js';
import { normalizeIranMobile, maskPhone } from './sms/sms.types.js';

describe('NotificationService & SMS utilities', () => {
  let provider: MockSmsProvider;
  let service: NotificationService;
  const originalAdminMobile = process.env.ADMIN_NOTIFICATION_MOBILE;

  beforeEach(() => {
    provider = new MockSmsProvider();
    service = new NotificationService(provider);
    process.env.ADMIN_NOTIFICATION_MOBILE = '09120000001, 09120000002';
  });

  afterEach(() => {
    if (originalAdminMobile === undefined) {
      delete process.env.ADMIN_NOTIFICATION_MOBILE;
    } else {
      process.env.ADMIN_NOTIFICATION_MOBILE = originalAdminMobile;
    }
  });

  describe('phone normalization and masking', () => {
    it('normalizes various valid Iranian mobile formats to 09XXXXXXXXX', () => {
      expect(normalizeIranMobile('09121234567')).toBe('09121234567');
      expect(normalizeIranMobile('+989121234567')).toBe('09121234567');
      expect(normalizeIranMobile('00989121234567')).toBe('09121234567');
      expect(normalizeIranMobile('989121234567')).toBe('09121234567');
      expect(normalizeIranMobile('9121234567')).toBe('09121234567');
    });

    it('rejects invalid or foreign mobile numbers gracefully', () => {
      expect(normalizeIranMobile('12345')).toBeNull();
      expect(normalizeIranMobile('+12345678901')).toBeNull();
      expect(normalizeIranMobile('02188888888')).toBeNull();
    });

    it('masks phone numbers for audit-safe logging', () => {
      expect(maskPhone('09121234567')).toBe('0912***567');
      expect(maskPhone('0910')).toBe('***');
    });
  });

  describe('inquiry creation notification', () => {
    it('dispatches customer confirmation SMS and deduplicated admin SMS list', async () => {
      await service.notifyInquiryCreated({
        inquiryId: 'inq-123',
        trackingNumber: 'TRJ-AB23CD',
        type: 'PRODUCT',
        customerName: 'شرکت پلاستیک پارس',
        customerMobile: '09121112233',
      });

      expect(provider.sentMessages).toHaveLength(3);
      expect(provider.sentMessages[0]).toMatchObject({
        to: '09121112233',
        template: 'INQUIRY_CREATED_CUSTOMER',
        tokens: expect.objectContaining({
          inquiryId: 'inq-123',
          trackingNumber: 'TRJ-AB23CD',
        }),
      });
      expect(provider.sentMessages[1]).toMatchObject({
        to: '09120000001',
        template: 'INQUIRY_CREATED_ADMIN',
        tokens: expect.objectContaining({
          inquiryId: 'inq-123',
          trackingNumber: 'TRJ-AB23CD',
          type: 'محصول',
        }),
      });
      expect(provider.sentMessages[2]).toMatchObject({
        to: '09120000002',
        template: 'INQUIRY_CREATED_ADMIN',
      });
    });

    it('persists admin notification and skips duplicate SMS when already SENT', async () => {
      const prisma = {
        inquiry: {
          findUnique: vi.fn().mockResolvedValue({
            trackingCode: 'TRJ-998877',
            owner: { displayName: 'علی', mobile: '09351112233' },
          }),
        },
        adminNotification: {
          upsert: vi.fn().mockResolvedValue({ id: 'notif-1' }),
        },
        notificationDelivery: {
          findUnique: vi.fn().mockResolvedValue({ id: 'del-1', status: 'SENT', attemptCount: 1 }),
          create: vi.fn(),
          update: vi.fn(),
        },
      };

      const persistedService = new NotificationService(provider, prisma as never);
      await persistedService.notifyInquiryCreated({
        inquiryId: 'inq-dup',
        type: 'INJECTION',
        customerName: '',
        customerMobile: '',
      });

      expect(prisma.adminNotification.upsert).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { dedupeKey: 'admin-notif:inquiry:inq-dup' },
        }),
      );
      expect(provider.sentMessages).toHaveLength(0);
    });

    it('merges active ADMIN/SALES mobiles from DB with env mobiles and deduplicates them', async () => {
      process.env.ADMIN_NOTIFICATION_MOBILE = '09120000001, 09120000002';
      const prisma = {
        user: {
          findMany: vi.fn().mockResolvedValue([
            { mobile: '+989120000002' },
            { mobile: '09350000003' },
          ]),
        },
        adminNotification: {
          upsert: vi.fn().mockResolvedValue({ id: 'notif-merge' }),
        },
        notificationDelivery: {
          findUnique: vi.fn().mockResolvedValue(null),
          create: vi.fn().mockResolvedValue({ id: 'del-merge' }),
          update: vi.fn().mockResolvedValue({}),
        },
      };

      const persistedService = new NotificationService(provider, prisma as never);
      await persistedService.notifyInquiryCreated({
        inquiryId: 'inq-merge',
        trackingNumber: 'TRJ-MERGE1',
        type: 'PRODUCT',
        customerName: 'مشتری',
        customerMobile: '09191112233',
      });

      const adminTargets = provider.sentMessages
        .filter((msg) => msg.template === 'INQUIRY_CREATED_ADMIN')
        .map((msg) => msg.to);
      expect(adminTargets).toEqual(['09120000001', '09120000002', '09350000003']);
      expect(prisma.user.findMany).toHaveBeenCalledWith({
        where: { status: 'ACTIVE', role: { in: ['ADMIN', 'SALES'] } },
        select: { mobile: true },
      });
    });
  });

  describe('quotation issuance notification', () => {
    it('dispatches customer SMS when quotation is issued', async () => {
      await service.notifyQuotationIssued({
        inquiryId: 'inq-456',
        quotationNumber: 1001,
        customerName: 'علی رضایی',
        customerMobile: '09351234567',
      });

      expect(provider.sentMessages).toHaveLength(1);
      expect(provider.sentMessages[0]).toMatchObject({
        to: '09351234567',
        template: 'QUOTATION_ISSUED_CUSTOMER',
        tokens: expect.objectContaining({
          quotationNumber: '1001',
          inquiryId: 'inq-456',
        }),
      });
    });
  });

  describe('inquiry message notification', () => {
    it('dispatches customer SMS when staff posts a message', async () => {
      await service.notifyInquiryMessage({
        inquiryId: 'inq-789',
        customerName: 'محمد احمدی',
        customerMobile: '+989129876543',
        senderRole: 'STAFF',
      });

      expect(provider.sentMessages).toHaveLength(1);
      expect(provider.sentMessages[0]).toMatchObject({
        to: '09129876543',
        template: 'INQUIRY_MESSAGE_CUSTOMER',
        tokens: expect.objectContaining({
          inquiryId: 'inq-789',
        }),
      });
    });
  });

  describe('safe retry and error isolation', () => {
    it('does not throw when the SMS provider fails', async () => {
      vi.spyOn(provider, 'send').mockRejectedValue(new Error('Upstream SMS gateway timeout'));

      await expect(
        service.notifyInquiryCreated({
          inquiryId: 'inq-err',
          type: 'CONTACT',
          customerName: 'خطا',
          customerMobile: '09120000000',
        }),
      ).resolves.not.toThrow();
    });

    it('rejects retrying a delivery that is already SENT', async () => {
      const prisma = {
        notificationDelivery: {
          findUnique: vi.fn().mockResolvedValue({
            id: 'del-sent',
            status: 'SENT',
            recipient: '09121234567',
            template: 'INQUIRY_CREATED_CUSTOMER',
            payload: {},
          }),
        },
      };

      const persistedService = new NotificationService(provider, prisma as never);
      await expect(persistedService.retryDelivery('del-sent')).rejects.toBeInstanceOf(ConflictException);
      expect(provider.sentMessages).toHaveLength(0);
    });

    it('retries a FAILED delivery and transitions it to SENT', async () => {
      const prisma = {
        notificationDelivery: {
          findUnique: vi.fn().mockResolvedValue({
            id: 'del-failed',
            status: 'FAILED',
            recipient: '09121234567',
            template: 'INQUIRY_CREATED_CUSTOMER',
            payload: { trackingNumber: 'TRJ-RETRY1' },
          }),
          update: vi
            .fn()
            .mockResolvedValueOnce({ id: 'del-failed', status: 'PENDING' })
            .mockResolvedValueOnce({ id: 'del-failed', status: 'SENT', attemptCount: 2 }),
        },
      };

      const persistedService = new NotificationService(provider, prisma as never);
      const result = await persistedService.retryDelivery('del-failed');

      expect(result).toMatchObject({ id: 'del-failed', status: 'SENT', attemptCount: 2 });
      expect(provider.sentMessages).toHaveLength(1);
      expect(provider.sentMessages[0]).toMatchObject({
        to: '09121234567',
        template: 'INQUIRY_CREATED_CUSTOMER',
        tokens: { trackingNumber: 'TRJ-RETRY1' },
      });
    });
  });
});
