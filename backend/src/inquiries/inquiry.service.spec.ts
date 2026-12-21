import { BadRequestException, ConflictException, HttpException, NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { InquiryRepository } from './inquiry.repository.js';
import { InquiryService } from './inquiry.service.js';

describe('InquiryService', () => {
  let repository: InquiryRepository;
  let service: InquiryService;
  const notifications = { notifyInquiryCreated: vi.fn().mockResolvedValue(undefined) };

  beforeEach(() => {
    vi.clearAllMocks();
    delete process.env.INQUIRY_RATE_LIMIT_PER_USER;
    delete process.env.INQUIRY_RATE_LIMIT_PER_IP;
    repository = {
      findPublishedProduct: vi.fn(),
      findPublishedService: vi.fn(),
      findPublishedMaterial: vi.fn(),
      findByIdempotencyKey: vi.fn().mockResolvedValue(null),
      findRecentDuplicate: vi.fn().mockResolvedValue(null),
      recordSuspiciousEvent: vi.fn().mockResolvedValue(undefined),
      create: vi.fn(),
      list: vi.fn(),
      summary: vi.fn(),
      getOwned: vi.fn(),
      customerAddMessage: vi.fn(),
      adminList: vi.fn(),
      adminSummary: vi.fn(),
      adminAssignees: vi.fn(),
      getAdmin: vi.fn(),
      adminTransitionStatus: vi.fn(),
      adminAssign: vi.fn(),
      adminAddNote: vi.fn(),
      adminAddMessage: vi.fn(),
    };
    service = new InquiryService(repository, notifications as never);
  });

  it('requires an eligible product, derives categoryId, and snapshots its approved name', async () => {
    vi.mocked(repository.findPublishedProduct).mockResolvedValue({
      id: 'p1',
      name: 'محصول واقعی',
      categoryId: 'cat-1',
    });
    vi.mocked(repository.create).mockResolvedValue({ id: 'i1', trackingCode: 'TRJ-AB23CD', type: 'PRODUCT' } as never);
    await service.createProduct('u1', { productId: 'p1', approximateQuantity: '100', idempotencyKey: 'key-1' });
    expect(repository.create).toHaveBeenCalledWith(
      'u1',
      expect.objectContaining({
        type: 'PRODUCT',
        productId: 'p1',
        categoryId: 'cat-1',
        catalogItemName: 'محصول واقعی',
        idempotencyKey: 'key-1',
      }),
    );
    expect(notifications.notifyInquiryCreated).toHaveBeenCalledWith(
      expect.objectContaining({ inquiryId: 'i1', trackingNumber: 'TRJ-AB23CD' }),
    );
  });

  it('rejects hidden catalog context, category mismatch, and too-short free text', async () => {
    vi.mocked(repository.findPublishedProduct).mockResolvedValueOnce(null);
    await expect(service.createProduct('u1', { productId: 'hidden' })).rejects.toBeInstanceOf(BadRequestException);

    vi.mocked(repository.findPublishedProduct).mockResolvedValueOnce({
      id: 'p1',
      name: 'محصول واقعی',
      categoryId: 'cat-1',
    });
    await expect(
      service.createProduct('u1', { productId: 'p1', categoryId: 'cat-other' }),
    ).rejects.toBeInstanceOf(BadRequestException);

    await expect(service.createInjection('u1', { partDescription: 'abc' })).rejects.toBeInstanceOf(BadRequestException);
    await expect(service.createContact('u1', { description: 'سلام' })).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rejects honeypot submissions and records a PII-free suspicious audit event', async () => {
    await expect(
      service.createContact('u1', { description: 'درخواست معتبر طولانی', website: 'https://spam.example' }),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(repository.create).not.toHaveBeenCalled();
    expect(repository.recordSuspiciousEvent).toHaveBeenCalledWith('INQUIRY_SPAM_BLOCKED', 'u1', {
      reason: 'honeypot',
      type: 'GENERAL_CONTACT',
    });
  });

  it('replays an idempotent inquiry without creating a duplicate or re-sending SMS', async () => {
    const existing = { id: 'i-existing', trackingCode: 'TRJ-XYZ999', type: 'PRODUCT' };
    vi.mocked(repository.findByIdempotencyKey).mockResolvedValue(existing as never);

    const result = await service.createProduct('u1', { productId: 'p1', idempotencyKey: 'idem-1' });
    expect(result).toEqual(existing);
    expect(repository.create).not.toHaveBeenCalled();
    expect(notifications.notifyInquiryCreated).not.toHaveBeenCalled();
  });

  it('blocks short-window duplicate submissions with 409 and existing trackingCode', async () => {
    vi.mocked(repository.findPublishedProduct).mockResolvedValue({ id: 'p1', name: 'سبد', categoryId: null });
    vi.mocked(repository.findRecentDuplicate).mockResolvedValue({ id: 'i-dup', trackingCode: 'TRJ-DUP123' });

    await expect(service.createProduct('u1', { productId: 'p1', approximateQuantity: '50' })).rejects.toMatchObject({
      status: 409,
      response: expect.objectContaining({
        code: 'INQUIRY_DUPLICATE_RECENT',
        existingInquiryId: 'i-dup',
        trackingCode: 'TRJ-DUP123',
      }),
    });
    expect(repository.create).not.toHaveBeenCalled();
    expect(repository.recordSuspiciousEvent).toHaveBeenCalledWith(
      'INQUIRY_DUPLICATE_BLOCKED',
      'u1',
      expect.objectContaining({ type: 'PRODUCT', existingInquiryId: 'i-dup' }),
    );
  });

  it('enforces per-user rate limit with 429 and continues succeeding even if SMS notification rejects', async () => {
    process.env.INQUIRY_RATE_LIMIT_PER_USER = '2';
    vi.mocked(repository.findPublishedProduct).mockResolvedValue({ id: 'p1', name: 'سبد', categoryId: null });
    vi.mocked(repository.create).mockResolvedValue({ id: 'i1', trackingCode: 'TRJ-111111', type: 'PRODUCT' } as never);
    notifications.notifyInquiryCreated.mockRejectedValue(new Error('SMS gateway down'));

    await expect(service.createProduct('u-rate', { productId: 'p1' }, '10.0.0.1')).resolves.toMatchObject({ id: 'i1' });
    await expect(service.createProduct('u-rate', { productId: 'p1' }, '10.0.0.1')).resolves.toMatchObject({ id: 'i1' });
    await expect(service.createProduct('u-rate', { productId: 'p1' }, '10.0.0.1')).rejects.toBeInstanceOf(HttpException);
    expect(repository.recordSuspiciousEvent).toHaveBeenCalledWith('INQUIRY_RATE_LIMITED', 'u-rate', {
      type: 'PRODUCT',
      scope: 'user',
    });
  });

  it('uses an owner-scoped repository lookup and returns uniform not found', async () => {
    vi.mocked(repository.getOwned).mockResolvedValue(null);
    await expect(service.get('owner-a', 'owned-by-b')).rejects.toBeInstanceOf(NotFoundException);
    expect(repository.getOwned).toHaveBeenCalledWith('owner-a', 'owned-by-b');
  });

  it('trims an owner message and maps terminal status rejection', async () => {
    vi.mocked(repository.customerAddMessage).mockResolvedValue({ kind: 'invalid_status' });
    await expect(service.addMessage('owner-a', 'i1', '  پاسخ مشتری  ')).rejects.toBeInstanceOf(ConflictException);
    expect(repository.customerAddMessage).toHaveBeenCalledWith('owner-a', 'i1', 'پاسخ مشتری', 'owner-a');
  });

  it('rejects a whitespace-only customer message before persistence', async () => {
    await expect(service.addMessage('owner-a', 'i1', '   ')).rejects.toBeInstanceOf(BadRequestException);
    expect(repository.customerAddMessage).not.toHaveBeenCalled();
  });

  it('delegates owner-scoped inquiry summary', async () => {
    vi.mocked(repository.summary).mockResolvedValue({ total: 4, open: 2, quoted: 1 });
    await expect(service.summary('owner-a')).resolves.toEqual({ total: 4, open: 2, quoted: 1 });
    expect(repository.summary).toHaveBeenCalledWith('owner-a');
  });
});
