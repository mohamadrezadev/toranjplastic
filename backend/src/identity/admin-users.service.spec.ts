import { describe, expect, it, vi } from 'vitest';
import { AdminUsersService } from './admin-users.service.js';
import { UserRoleDto, UserStatusFilterDto } from './dto/admin-users.dto.js';

const now = new Date('2026-12-10T08:00:00Z');
const customerRow = {
  id: 'u-cust',
  mobile: '+989121111111',
  displayName: 'مشتری نمونه',
  email: 'cust@example.com',
  companyName: 'شرکت پلاستیک',
  role: 'CUSTOMER' as const,
  status: 'ACTIVE' as const,
  version: 0,
  lastLoginAt: null,
  createdAt: now,
  updatedAt: now,
};

function prismaMock() {
  const mock = {
    user: {
      count: vi.fn(),
      findMany: vi.fn(),
      findUnique: vi.fn(),
      findUniqueOrThrow: vi.fn(),
      updateMany: vi.fn(),
    },
    authSession: { updateMany: vi.fn() },
    userRoleHistory: { findMany: vi.fn(), create: vi.fn() },
    securityAuditEvent: { create: vi.fn() },
    $executeRawUnsafe: vi.fn(),
    $transaction: vi.fn(),
  };
  mock.$transaction.mockImplementation(async (work: (tx: typeof mock) => unknown) => work(mock));
  return mock;
}

function staffServiceMock() {
  return {
    syncStrapiRoleBestEffort: vi.fn().mockResolvedValue(undefined),
  };
}

describe('AdminUsersService', () => {
  it('lists all roles with search, role, status filters and bounded paging', async () => {
    const prisma = prismaMock();
    prisma.user.count.mockResolvedValue(1);
    prisma.user.findMany.mockResolvedValue([customerRow]);
    const service = new AdminUsersService(prisma as never, staffServiceMock() as never);

    const result = await service.list({
      q: ' 0912 ',
      role: UserRoleDto.CUSTOMER,
      status: UserStatusFilterDto.ACTIVE,
      page: 2,
      pageSize: 10,
    });

    expect(result.items[0]).toMatchObject({ id: 'u-cust', role: 'CUSTOMER', capabilities: [] });
    expect(result.total).toBe(1);
    expect(prisma.user.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        skip: 10,
        take: 10,
        orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
      }),
    );
    expect(prisma.user.findMany.mock.calls[0][0].where.OR).toEqual(
      expect.arrayContaining([
        { mobile: { contains: '0912', mode: 'insensitive' } },
        { mobile: { contains: '+98912', mode: 'insensitive' } },
      ]),
    );
  });

  it('returns user detail with role history and throws 404 for unknown user', async () => {
    const prisma = prismaMock();
    prisma.user.findUnique.mockResolvedValueOnce(customerRow).mockResolvedValueOnce(null);
    prisma.userRoleHistory.findMany.mockResolvedValue([
      {
        id: 'rh-1',
        previousRole: 'CUSTOMER',
        nextRole: 'SALES',
        resultingVersion: 1,
        createdAt: now,
        actor: { id: 'u-admin', displayName: 'مدیر کل', role: 'ADMIN' },
      },
    ]);
    const service = new AdminUsersService(prisma as never, staffServiceMock() as never);

    const detail = await service.get('u-cust');
    expect(detail.roleHistory).toHaveLength(1);
    expect(detail.capabilities).toEqual([]);
    await expect(service.get('missing')).rejects.toMatchObject({ status: 404 });
  });

  it('promotes CUSTOMER to ADMIN, revokes sessions, writes UserRoleHistory & PII-free audit, and syncs Strapi', async () => {
    const prisma = prismaMock();
    const staffService = staffServiceMock();
    prisma.user.findUnique.mockResolvedValue(customerRow);
    prisma.user.updateMany.mockResolvedValue({ count: 1 });
    prisma.user.findUniqueOrThrow.mockResolvedValue({
      ...customerRow,
      role: 'ADMIN',
      version: 1,
    });
    prisma.authSession.updateMany.mockResolvedValue({ count: 1 });
    prisma.userRoleHistory.create.mockResolvedValue({});
    prisma.securityAuditEvent.create.mockResolvedValue({});

    const result = await new AdminUsersService(prisma as never, staffService as never).changeRole(
      'u-cust',
      'ADMIN',
      0,
      'u-admin',
    );

    expect(result.role).toBe('ADMIN');
    expect(result.version).toBe(1);
    expect(result.capabilities).toContain('STAFF_MANAGEMENT');
    expect(prisma.$executeRawUnsafe).toHaveBeenCalledWith('SELECT pg_advisory_xact_lock($1)', 20261015);
    expect(prisma.authSession.updateMany).toHaveBeenCalledWith({
      where: { userId: 'u-cust', revokedAt: null },
      data: { revokedAt: expect.any(Date) },
    });
    expect(prisma.userRoleHistory.create).toHaveBeenCalledWith({
      data: {
        targetUserId: 'u-cust',
        actorId: 'u-admin',
        previousRole: 'CUSTOMER',
        nextRole: 'ADMIN',
        resultingVersion: 1,
      },
    });
    expect(prisma.securityAuditEvent.create.mock.calls[0][0].data.metadata).toEqual({
      targetUserId: 'u-cust',
      previousRole: 'CUSTOMER',
      nextRole: 'ADMIN',
      version: 1,
    });
    expect(staffService.syncStrapiRoleBestEffort).toHaveBeenCalledWith({
      mobile: customerRow.mobile,
      email: customerRow.email,
      displayName: customerRow.displayName,
      role: 'ADMIN',
      status: 'ACTIVE',
    });
  });

  it('revokes ADMIN back to CUSTOMER and deactivates Strapi account best-effort', async () => {
    const prisma = prismaMock();
    const staffService = staffServiceMock();
    prisma.user.findUnique.mockResolvedValue({ ...customerRow, id: 'u-admin-2', role: 'ADMIN', version: 2 });
    prisma.user.count.mockResolvedValue(2);
    prisma.user.updateMany.mockResolvedValue({ count: 1 });
    prisma.user.findUniqueOrThrow.mockResolvedValue({ ...customerRow, id: 'u-admin-2', role: 'CUSTOMER', version: 3 });

    const result = await new AdminUsersService(prisma as never, staffService as never).changeRole(
      'u-admin-2',
      'CUSTOMER',
      2,
      'u-admin',
    );

    expect(result.role).toBe('CUSTOMER');
    expect(result.capabilities).toEqual([]);
    expect(staffService.syncStrapiRoleBestEffort).toHaveBeenCalledWith(
      expect.objectContaining({ role: 'CUSTOMER', status: 'ACTIVE' }),
    );
  });

  it('rejects self-change before starting a transaction', async () => {
    const prisma = prismaMock();
    await expect(
      new AdminUsersService(prisma as never, staffServiceMock() as never).changeRole('u-admin', 'CUSTOMER', 0, 'u-admin'),
    ).rejects.toMatchObject({
      status: 403,
      response: expect.objectContaining({ code: 'USER_SELF_CHANGE_FORBIDDEN' }),
    });
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('protects the last active administrator from demotion or deactivation', async () => {
    const prisma = prismaMock();
    prisma.user.findUnique.mockResolvedValue({ ...customerRow, id: 'u-admin-only', role: 'ADMIN', status: 'ACTIVE' });
    prisma.user.count.mockResolvedValue(1);

    await expect(
      new AdminUsersService(prisma as never, staffServiceMock() as never).changeRole('u-admin-only', 'CUSTOMER', 0, 'u-other'),
    ).rejects.toMatchObject({
      status: 409,
      response: expect.objectContaining({ code: 'USER_LAST_ADMIN_CONFLICT' }),
    });
    expect(prisma.user.updateMany).not.toHaveBeenCalled();
    expect(prisma.authSession.updateMany).not.toHaveBeenCalled();
  });

  it('rejects stale expectedVersion and unchanged role cleanly', async () => {
    const prisma = prismaMock();
    prisma.user.findUnique.mockResolvedValueOnce({ ...customerRow, version: 3 });
    const service = new AdminUsersService(prisma as never, staffServiceMock() as never);

    await expect(service.changeRole('u-cust', 'SALES', 2, 'u-admin')).rejects.toMatchObject({
      status: 409,
      response: expect.objectContaining({ code: 'USER_VERSION_CONFLICT' }),
    });

    prisma.user.findUnique.mockResolvedValueOnce({ ...customerRow, role: 'CUSTOMER', version: 3 });
    await expect(service.changeRole('u-cust', 'CUSTOMER', 3, 'u-admin')).rejects.toMatchObject({
      status: 400,
      response: expect.objectContaining({ code: 'USER_ROLE_UNCHANGED' }),
    });
  });

  it('propagates transaction failures so no partial Strapi sync happens', async () => {
    const prisma = prismaMock();
    const staffService = staffServiceMock();
    prisma.user.findUnique.mockResolvedValue(customerRow);
    prisma.user.updateMany.mockResolvedValue({ count: 1 });
    prisma.authSession.updateMany.mockRejectedValue(new Error('session write failed'));

    await expect(
      new AdminUsersService(prisma as never, staffService as never).changeRole('u-cust', 'OPERATOR', 0, 'u-admin'),
    ).rejects.toThrow('session write failed');
    expect(staffService.syncStrapiRoleBestEffort).not.toHaveBeenCalled();
  });
});
