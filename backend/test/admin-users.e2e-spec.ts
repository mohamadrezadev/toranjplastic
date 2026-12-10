import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { configureApp } from '../src/app.setup.js';
import { DatabaseModule } from '../src/database/database.module.js';
import { PrismaService } from '../src/database/prisma.service.js';
import { digestToken } from '../src/identity/identity.security.js';
import { IdentityModule } from '../src/identity/identity.module.js';

const now = new Date('2026-12-10T00:00:00Z');
const customer = {
  id: 'u-customer-1',
  mobile: '+989123334455',
  displayName: 'مشتری تست',
  email: 'cust@example.com',
  companyName: 'شرکت تست',
  role: 'CUSTOMER' as const,
  status: 'ACTIVE' as const,
  version: 0,
  lastLoginAt: null,
  createdAt: now,
  updatedAt: now,
};
const actorAccount = (role: 'ADMIN' | 'SALES' | 'OPERATOR' | 'CUSTOMER') => ({
  ...customer,
  id: `${role.toLowerCase()}-actor`,
  role,
  displayName: role,
});

describe('admin users API contract', () => {
  let app: INestApplication;
  let actor = actorAccount('ADMIN');
  const prisma = {
    user: {
      count: vi.fn(),
      findMany: vi.fn(),
      findFirst: vi.fn(),
      findUnique: vi.fn(),
      findUniqueOrThrow: vi.fn(),
      create: vi.fn(),
      updateMany: vi.fn(),
    },
    authSession: { findUnique: vi.fn(), updateMany: vi.fn() },
    userRoleHistory: { findMany: vi.fn(), create: vi.fn() },
    securityAuditEvent: { create: vi.fn() },
    $executeRawUnsafe: vi.fn(),
    $transaction: vi.fn(),
  };

  beforeAll(async () => {
    prisma.$transaction.mockImplementation(async (work: (tx: typeof prisma) => unknown) => work(prisma));
    const module = await Test.createTestingModule({ imports: [DatabaseModule, IdentityModule] })
      .overrideProvider(PrismaService)
      .useValue(prisma)
      .compile();
    app = module.createNestApplication();
    configureApp(app, {
      port: 3001,
      frontendOrigin: 'http://localhost:3000',
      auth: { sessionDays: 7, loginLimit: 10, loginWindowSeconds: 900, cookieSecure: false },
    });
    await app.init();
  });

  beforeEach(() => {
    vi.clearAllMocks();
    actor = actorAccount('ADMIN');
    prisma.authSession.findUnique.mockImplementation(async () => ({
      id: 'session-1',
      expiresAt: new Date(Date.now() + 60_000),
      revokedAt: null,
      csrfDigest: digestToken('csrf'),
      user: actor,
    }));
    prisma.user.count.mockResolvedValue(1);
    prisma.user.findMany.mockResolvedValue([customer]);
    prisma.user.findUnique.mockResolvedValue(customer);
    prisma.userRoleHistory.findMany.mockResolvedValue([]);
  });

  afterAll(() => app.close());

  const authed = (req: request.Test) =>
    req
      .set('cookie', 'toranj_session=session; toranj_csrf=csrf')
      .set('origin', 'http://localhost:3000')
      .set('x-csrf-token', 'csrf');

  it('returns bounded no-store directory and detail with roleHistory to ADMIN', async () => {
    const listRes = await authed(request(app.getHttpServer()).get('/api/v1/admin/users?q=0912')).expect(200);
    expect(listRes.headers['cache-control']).toBe('no-store');
    expect(listRes.body.items[0]).toMatchObject({ id: 'u-customer-1', role: 'CUSTOMER', capabilities: [] });
    expect(listRes.body.items[0]).not.toHaveProperty('password');

    const detailRes = await authed(request(app.getHttpServer()).get('/api/v1/admin/users/u-customer-1')).expect(200);
    expect(detailRes.headers['cache-control']).toBe('no-store');
    expect(detailRes.body.roleHistory).toEqual([]);
  });

  it('denies CUSTOMER, SALES, and OPERATOR without disclosing user data or writing mutations', async () => {
    for (const role of ['CUSTOMER', 'SALES', 'OPERATOR'] as const) {
      actor = actorAccount(role);
      const res = await authed(request(app.getHttpServer()).get('/api/v1/admin/users')).expect(403);
      expect(res.body).not.toHaveProperty('items');
      await authed(
        request(app.getHttpServer())
          .patch('/api/v1/admin/users/u-customer-1/role')
          .send({ role: 'ADMIN', expectedVersion: 0 }),
      ).expect(403);
    }
    expect(prisma.user.findMany).not.toHaveBeenCalled();
    expect(prisma.user.updateMany).not.toHaveBeenCalled();
  });

  it('rejects unauthenticated callers (401) and missing CSRF tokens (401)', async () => {
    await request(app.getHttpServer()).get('/api/v1/admin/users').expect(401);
    await request(app.getHttpServer())
      .patch('/api/v1/admin/users/u-customer-1/role')
      .set('cookie', 'toranj_session=session; toranj_csrf=csrf')
      .set('origin', 'http://localhost:3000')
      .send({ role: 'SALES', expectedVersion: 0 })
      .expect(401);
  });

  it('rejects unknown roles and extra unapproved fields with 400', async () => {
    await authed(
      request(app.getHttpServer())
        .patch('/api/v1/admin/users/u-customer-1/role')
        .send({ role: 'SUPER_ADMIN', expectedVersion: 0, extra: true }),
    ).expect(400);
    expect(prisma.user.updateMany).not.toHaveBeenCalled();
  });

  it('promotes CUSTOMER to SALES and revokes SALES back to CUSTOMER with session revocation and role history', async () => {
    prisma.user.updateMany.mockResolvedValue({ count: 1 });
    prisma.user.findUniqueOrThrow.mockResolvedValueOnce({ ...customer, role: 'SALES', version: 1 });

    const promoteRes = await authed(
      request(app.getHttpServer())
        .patch('/api/v1/admin/users/u-customer-1/role')
        .send({ role: 'SALES', expectedVersion: 0 }),
    ).expect(200);
    expect(promoteRes.body).toMatchObject({
      role: 'SALES',
      version: 1,
      capabilities: ['MANAGEMENT_ACCESS', 'INQUIRY_OPERATIONS', 'QUOTATION_MANAGEMENT'],
    });
    expect(prisma.authSession.updateMany).toHaveBeenCalledTimes(1);
    expect(prisma.userRoleHistory.create).toHaveBeenCalledTimes(1);

    prisma.user.findUnique.mockResolvedValueOnce({ ...customer, role: 'SALES', version: 1 });
    prisma.user.findUniqueOrThrow.mockResolvedValueOnce({ ...customer, role: 'CUSTOMER', version: 2 });
    const revokeRes = await authed(
      request(app.getHttpServer())
        .patch('/api/v1/admin/users/u-customer-1/role')
        .send({ role: 'CUSTOMER', expectedVersion: 1 }),
    ).expect(200);
    expect(revokeRes.body).toMatchObject({ role: 'CUSTOMER', version: 2, capabilities: [] });
  });
});
