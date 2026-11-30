import { describe, expect, it, vi } from 'vitest';
import { AdminUsersController } from './admin-users.controller.js';
import { CAPABILITIES, REQUIRED_CAPABILITY } from './capabilities.js';
import { CapabilityGuard, CsrfGuard } from './auth.guard.js';

describe('AdminUsersController', () => {
  it('enforces STAFF_MANAGEMENT capability and CsrfGuard on reset link issuance', () => {
    const capability = Reflect.getMetadata(REQUIRED_CAPABILITY, AdminUsersController);
    const controllerGuards = Reflect.getMetadata('__guards__', AdminUsersController);
    const linkGuards = Reflect.getMetadata('__guards__', AdminUsersController.prototype.createPasswordResetLink);

    expect(capability).toBe(CAPABILITIES.STAFF_MANAGEMENT);
    expect(controllerGuards).toEqual([CapabilityGuard]);
    expect(linkGuards).toEqual([CsrfGuard]);
  });

  it('delegates list and password reset link creation to IdentityService', async () => {
    const identity = {
      listAdminUsers: vi.fn().mockResolvedValue([]),
      createAdminPasswordResetLink: vi.fn().mockResolvedValue({ resetPath: '/auth/reset-password?token=abc', resetUrl: 'http://localhost:3000/auth/reset-password?token=abc', expiresAt: '2026-11-30T12:00:00.000Z', expiresInMinutes: 30 }),
    };
    const controller = new AdminUsersController(identity as never);
    await controller.list({ q: '0912' });
    await controller.createPasswordResetLink({ id: 'u-cust' }, { auth: { account: { id: 'u-admin' } } } as never);

    expect(identity.listAdminUsers).toHaveBeenCalledWith({ q: '0912' });
    expect(identity.createAdminPasswordResetLink).toHaveBeenCalledWith('u-cust', 'u-admin');
  });
});
