import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { configureApp } from '../src/app.setup.js';
import { DatabaseModule } from '../src/database/database.module.js';
import { PrismaService } from '../src/database/prisma.service.js';
import { digestToken } from '../src/identity/identity.security.js';
import { IdentityModule } from '../src/identity/identity.module.js';
import { InquiriesModule } from '../src/inquiries/inquiries.module.js';

const user = { id: 'u1', mobile: '+989123456789', displayName: 'Test', email: null, companyName: null, role: 'CUSTOMER', status: 'ACTIVE', lastLoginAt: null, createdAt: new Date(), updatedAt: new Date() };
const history = { id: 'h1', fromStatus: null, toStatus: 'SUBMITTED', createdAt: new Date() };
const inquiry = { id: 'i1', trackingCode: 'TRJ-AB23CD', type: 'PRODUCT', status: 'SUBMITTED', ownerId: 'u1', categoryId: 'cat-1', category: { name: 'سبدها' }, product: { categoryId: 'cat-1', category: { name: 'سبدها' } }, catalogItemName: 'ظرف نمونه', description: null, approximateQuantity: '100', quantityUnit: null, deliveryCity: null, requestedTiming: null, partDescription: null, moldStatus: null, materialName: null, color: null, materialRequestKind: null, polymerName: null, grade: null, brand: null, materialCondition: null, application: null, specifications: null, createdAt: new Date(), updatedAt: new Date(), statusHistory: [history] };
const prisma = {
  authSession: { findUnique: vi.fn() },
  product: { findFirst: vi.fn() }, injectionService: { findFirst: vi.fn() }, material: { findFirst: vi.fn() },
  inquiry: { create: vi.fn(), findUnique: vi.fn(), findUniqueOrThrow: vi.fn(), count: vi.fn(), findMany: vi.fn(), findFirst: vi.fn() },
  inquiryStatusHistory: { create: vi.fn() },
  securityAuditEvent: { create: vi.fn() },
  $transaction: vi.fn(),
};

describe('customer inquiries API contract', () => {
  let app: INestApplication;
  beforeAll(async () => {
    const module = await Test.createTestingModule({ imports: [DatabaseModule, IdentityModule, InquiriesModule] }).overrideProvider(PrismaService).useValue(prisma).compile();
    app = module.createNestApplication();
    configureApp(app, { port: 3001, frontendOrigin: 'http://localhost:3000', auth: { sessionDays: 7, loginLimit: 10, loginWindowSeconds: 900, cookieSecure: false } });
    await app.init();
  });
  beforeEach(() => {
    vi.clearAllMocks();
    prisma.authSession.findUnique.mockResolvedValue({ id: 's1', expiresAt: new Date(Date.now() + 60_000), revokedAt: null, csrfDigest: digestToken('csrf'), user });
    prisma.product.findFirst.mockResolvedValue({ id: 'p1', name: 'ظرف نمونه', categoryId: 'cat-1' });
    prisma.inquiry.create.mockResolvedValue({ id: 'i1' });
    prisma.inquiryStatusHistory.create.mockResolvedValue(history);
    prisma.inquiry.findUnique.mockResolvedValue(null);
    prisma.inquiry.findUniqueOrThrow.mockResolvedValue(inquiry);
    prisma.inquiry.count.mockResolvedValue(1);
    prisma.inquiry.findMany.mockResolvedValue([inquiry]);
    prisma.inquiry.findFirst.mockResolvedValue(inquiry);
    prisma.securityAuditEvent.create.mockResolvedValue({});
    prisma.$transaction.mockImplementation((work: (client: typeof prisma) => unknown) => work(prisma));
  });
  afterAll(() => app.close());

  const authenticated = (method: 'get' | 'post', path: string) => request(app.getHttpServer())[method](path).set('cookie', 'toranj_session=session; toranj_csrf=csrf');

  it('creates an inquiry with trackingCode and history with CSRF proof and no-store response', async () => {
    prisma.inquiry.findFirst.mockResolvedValueOnce(null);
    const response = await authenticated('post', '/api/v1/inquiries/product').set('x-csrf-token', 'csrf').send({ productId: 'p1', approximateQuantity: '100', idempotencyKey: 'k1' }).expect(201);
    expect(response.headers['cache-control']).toBe('no-store');
    expect(response.body.trackingCode).toBe('TRJ-AB23CD');
    expect(response.body).not.toHaveProperty('ownerId');
    expect(response.body).not.toHaveProperty('internalNote');
    expect(prisma.inquiryStatusHistory.create).toHaveBeenCalledWith({ data: expect.objectContaining({ toStatus: 'SUBMITTED', actorId: 'u1' }) });
  });

  it('rejects honeypot spam with 400 and blocks short-window duplicates with 409', async () => {
    await authenticated('post', '/api/v1/inquiries/contact').set('x-csrf-token', 'csrf').send({ description: 'درخواست معتبر طولانی', website: 'http://spam.bot' }).expect(400);
    expect(prisma.inquiry.create).not.toHaveBeenCalled();

    prisma.inquiry.findFirst.mockResolvedValueOnce({ id: 'i1', trackingCode: 'TRJ-AB23CD' });
    const dup = await authenticated('post', '/api/v1/inquiries/product').set('x-csrf-token', 'csrf').send({ productId: 'p1', approximateQuantity: '100' }).expect(409);
    expect(dup.body).toMatchObject({ code: 'INQUIRY_DUPLICATE_RECENT', existingInquiryId: 'i1', trackingCode: 'TRJ-AB23CD' });
  });

  it('rejects missing CSRF and forged ownership fields without persistence', async () => {
    await authenticated('post', '/api/v1/inquiries/product').send({ productId: 'p1' }).expect(401);
    await authenticated('post', '/api/v1/inquiries/product').set('x-csrf-token', 'csrf').send({ productId: 'p1', ownerId: 'other' }).expect(400);
    expect(prisma.inquiry.create).not.toHaveBeenCalled();
  });

  it('does not disclose a non-owned inquiry', async () => {
    prisma.inquiry.findFirst.mockResolvedValue(null);
    await authenticated('get', '/api/v1/inquiries/i-other').expect(404);
    expect(prisma.inquiry.findFirst).toHaveBeenCalledWith(expect.objectContaining({ where: { id: 'i-other', ownerId: 'u1' } }));
  });

  it('returns owner-scoped inquiry summary with no-store and rejects unauthenticated requests', async () => {
    prisma.inquiry.count
      .mockResolvedValueOnce(4)
      .mockResolvedValueOnce(3)
      .mockResolvedValueOnce(1);

    const response = await authenticated('get', '/api/v1/inquiries/summary').expect(200);
    expect(response.headers['cache-control']).toBe('no-store');
    expect(response.body).toEqual({ total: 4, open: 3, quoted: 1 });
    expect(prisma.inquiry.count).toHaveBeenNthCalledWith(1, { where: { ownerId: 'u1' } });
    expect(prisma.inquiry.count).toHaveBeenNthCalledWith(3, { where: { ownerId: 'u1', status: 'QUOTED' } });

    await request(app.getHttpServer()).get('/api/v1/inquiries/summary').expect(401);
  });
});
