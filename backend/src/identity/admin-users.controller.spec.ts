import { describe, expect, it, vi } from 'vitest';
import { AdminUsersController } from './admin-users.controller.js';
import { CAPABILITIES, REQUIRED_CAPABILITY } from './capabilities.js';
import { CapabilityGuard, CsrfGuard } from './auth.guard.js';
import { UserRoleDto, UserStatusMutationDto } from './dto/admin-users.dto.js';

describe('AdminUsersController', () => {
  it('enforces STAFF_MANAGEMENT capability and CsrfGuard on mutating routes', () => {
    const capability = Reflect.getMetadata(REQUIRED_CAPABILITY, AdminUsersController);
    const controllerGuards = Reflect.getMetadata('__guards__', AdminUsersController);
    const roleGuards = Reflect.getMetadata('__guards__', AdminUsersController.prototype.changeRole);
    const statusGuards = Reflect.getMetadata('__guards__', AdminUsersController.prototype.changeStatus);
    const linkGuards = Reflect.getMetadata('__guards__', AdminUsersController.prototype.createPasswordResetLink);

    expect(capability).toBe(CAPABILITIES.STAFF_MANAGEMENT);
    expect(controllerGuards).toEqual([CapabilityGuard]);
    expect(roleGuards).toEqual([CsrfGuard]);
    expect(statusGuards).toEqual([CsrfGuard]);
    expect(linkGuards).toEqual([CsrfGuard]);
  });

  it('delegates directory, detail, role/status mutations, history, and reset link creation', async () => {
    const adminUsers = {
      list: vi.fn().mockResolvedValue({ items: [], page: 1, pageSize: 20, total: 0, pageCount: 0 }),
      get: vi.fn().mockResolvedValue({ id: 'u-cust', roleHistory: [] }),
      getRoleHistory: vi.fn().mockResolvedValue([]),
      changeRole: vi.fn().mockResolvedValue({ id: 'u-cust', role: 'SALES', version: 1 }),
      changeStatus: vi.fn().mockResolvedValue({ id: 'u-cust', status: 'DISABLED', version: 1 }),
    };
    const identity = {
      createAdminPasswordResetLink: vi.fn().mockResolvedValue({
        resetPath: '/auth/reset-password?token=abc',
        resetUrl: 'http://localhost:3000/auth/reset-password?token=abc',
        expiresAt: '2026-11-30T12:00:00.000Z',
        expiresInMinutes: 30,
      }),
    };
    const controller = new AdminUsersController(adminUsers as never, identity as never);
    const req = { auth: { account: { id: 'u-admin' } } } as never;

    await controller.list({ q: '0912', page: 1, pageSize: 20 });
    await controller.get({ id: 'u-cust' });
    await controller.roleHistory({ id: 'u-cust' });
    await controller.changeRole({ id: 'u-cust' }, { role: UserRoleDto.SALES, expectedVersion: 0 }, req);
    await controller.changeStatus({ id: 'u-cust' }, { status: UserStatusMutationDto.DISABLED, expectedVersion: 1 }, req);
    await controller.createPasswordResetLink({ id: 'u-cust' }, req);

    expect(adminUsers.list).toHaveBeenCalledWith({ q: '0912', page: 1, pageSize: 20 });
    expect(adminUsers.get).toHaveBeenCalledWith('u-cust');
    expect(adminUsers.getRoleHistory).toHaveBeenCalledWith('u-cust');
    expect(adminUsers.changeRole).toHaveBeenCalledWith('u-cust', UserRoleDto.SALES, 0, 'u-admin');
    expect(adminUsers.changeStatus).toHaveBeenCalledWith('u-cust', UserStatusMutationDto.DISABLED, 1, 'u-admin');
    expect(identity.createAdminPasswordResetLink).toHaveBeenCalledWith('u-cust', 'u-admin');
  });
});
