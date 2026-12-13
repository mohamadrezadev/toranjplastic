import { describe, expect, it, vi } from 'vitest';
import { hashPassword } from './identity.security.js';
import { IdentityService } from './identity.service.js';
import type { AuthenticatedRequest } from './identity.types.js';

const user = { id: 'u1', mobile: '+989123456789', displayName: 'Test', email: null, companyName: null, role: 'CUSTOMER' as const, status: 'ACTIVE' as const, profileCompleted: true, version: 0, lastLoginAt: null, createdAt: new Date(), updatedAt: new Date() };

function prismaMock() {
  const mock = {
    user: { create: vi.fn(), findUnique: vi.fn(), update: vi.fn(), count: vi.fn() },
    authSession: { create: vi.fn(), update: vi.fn(), updateMany: vi.fn(), findUnique: vi.fn() },
    securityAuditEvent: { create: vi.fn() },
    $transaction: vi.fn(),
  };
  mock.$transaction.mockImplementation(async (work: unknown) => typeof work === 'function' ? (work as (value: typeof mock) => unknown)(mock) : Promise.all(work as Promise<unknown>[]));
  return mock;
}

describe('IdentityService', () => {
  it('maps role capabilities and enforces the configured origin', () => {
    const service = new IdentityService(prismaMock() as never);
    expect(service.toPublic({ ...user, role: 'SALES' })).toMatchObject({
      role: 'SALES',
      capabilities: ['MANAGEMENT_ACCESS', 'INQUIRY_OPERATIONS', 'QUOTATION_MANAGEMENT'],
    });
    expect(() => service.assertOrigin('http://localhost:3000')).not.toThrow();
    expect(() => service.assertOrigin('https://attacker.example')).toThrow();
  });

  it('registers only database-default customer fields and omits password from the DTO', async () => {
    const prisma = prismaMock();
    prisma.user.create.mockResolvedValue(user);
    const result = await new IdentityService(prisma as never).register({ mobile: '09123456789', displayName: ' Test ', password: 'strong-password' }, '127.0.0.1');
    const data = prisma.user.create.mock.calls[0][0].data;
    expect(data).not.toHaveProperty('role');
    expect(data.password.create.passwordHash).toMatch(/^\$argon2id\$/);
    expect(result).not.toHaveProperty('password');
  });

  it('normalizes optional registration fields and returns a generic duplicate conflict', async () => {
    const prisma = prismaMock();
    prisma.user.create.mockResolvedValueOnce(user).mockRejectedValueOnce({ code: 'P2002' });
    const service = new IdentityService(prisma as never);
    await service.register(
      {
        mobile: '09123456789',
        displayName: ' Test ',
        password: 'strong-password',
        email: ' test@example.com ',
        companyName: ' شرکت ',
      },
      '127.0.0.1',
    );
    expect(prisma.user.create.mock.calls[0][0].data).toMatchObject({
      email: 'test@example.com',
      companyName: 'شرکت',
    });
    await expect(
      service.register(
        { mobile: '09123456789', displayName: 'Test', password: 'strong-password' },
        '127.0.0.2',
      ),
    ).rejects.toMatchObject({ status: 409 });
  });

  it('rethrows unexpected registration persistence errors', async () => {
    const prisma = prismaMock();
    const failure = new Error('database unavailable');
    prisma.user.create.mockRejectedValue(failure);
    await expect(
      new IdentityService(prisma as never).register(
        { mobile: '09123456789', displayName: 'Test', password: 'strong-password' },
        '127.0.0.1',
      ),
    ).rejects.toBe(failure);
  });

  it('uses one generic unauthorized result for an unknown login', async () => {
    const prisma = prismaMock();
    prisma.user.findUnique.mockResolvedValue(null);
    await expect(new IdentityService(prisma as never).login({ mobile: '09123456789', password: 'incorrect-password' }, '127.0.0.1', undefined, { cookie: vi.fn() } as never)).rejects.toMatchObject({ status: 401 });
    expect(prisma.authSession.create).not.toHaveBeenCalled();
  });

  it('increments and then enforces the bounded login rate limit', async () => {
    vi.stubEnv('AUTH_LOGIN_LIMIT', '2');
    try {
      const prisma = prismaMock();
      prisma.user.findUnique.mockResolvedValue(null);
      const service = new IdentityService(prisma as never);
      const input = { mobile: '09123456789', password: 'incorrect-password' };
      const response = { cookie: vi.fn() } as never;
      await expect(service.login(input, '127.0.0.1', undefined, response)).rejects.toMatchObject({ status: 401 });
      await expect(service.login(input, '127.0.0.1', undefined, response)).rejects.toMatchObject({ status: 401 });
      await expect(service.login(input, '127.0.0.1', undefined, response)).rejects.toMatchObject({ status: 429 });
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it('creates opaque cookies and returns no credential after valid login', async () => {
    const prisma = prismaMock();
    prisma.user.findUnique.mockResolvedValue({ ...user, password: { passwordHash: await hashPassword('strong-password') } });
    prisma.user.update.mockResolvedValue(user);
    prisma.authSession.create.mockResolvedValue({});
    const response = { cookie: vi.fn() };
    const result = await new IdentityService(prisma as never).login({ mobile: '09123456789', password: 'strong-password' }, '127.0.0.1', undefined, response as never);
    expect(response.cookie).toHaveBeenCalledTimes(2);
    expect(prisma.authSession.create.mock.calls[0][0].data.tokenDigest).toHaveLength(64);
    expect(result).not.toHaveProperty('password');
  });

  it('revokes an existing session token during login and rejects inactive accounts', async () => {
    const prisma = prismaMock();
    const passwordHash = await hashPassword('strong-password');
    prisma.user.findUnique
      .mockResolvedValueOnce({ ...user, password: { passwordHash } })
      .mockResolvedValueOnce({ ...user, status: 'DISABLED', password: { passwordHash } });
    prisma.user.update.mockResolvedValue(user);
    prisma.authSession.updateMany.mockResolvedValue({ count: 1 });
    prisma.authSession.create.mockResolvedValue({});
    const service = new IdentityService(prisma as never);
    await service.login(
      { mobile: '09123456789', password: 'strong-password' },
      '127.0.0.1',
      'toranj_session=old-session',
      { cookie: vi.fn() } as never,
    );
    expect(prisma.authSession.updateMany).toHaveBeenCalledOnce();
    await expect(
      service.login(
        { mobile: 'invalid', password: 'strong-password' },
        '127.0.0.2',
        undefined,
        { cookie: vi.fn() } as never,
      ),
    ).rejects.toMatchObject({ status: 401 });
  });

  it('issues CSRF cookies and authenticates only active non-expired sessions', async () => {
    const prisma = prismaMock();
    const response = { cookie: vi.fn() };
    const service = new IdentityService(prisma as never);
    expect(service.issueCsrf(response as never).csrfToken).toBeTypeOf('string');
    expect(response.cookie).toHaveBeenCalledOnce();

    await expect(
      service.authenticate({ headers: {} } as AuthenticatedRequest),
    ).rejects.toMatchObject({ status: 401 });
    prisma.authSession.findUnique.mockResolvedValueOnce(null);
    await expect(
      service.authenticate({ headers: { cookie: 'toranj_session=x' } } as AuthenticatedRequest),
    ).rejects.toMatchObject({ status: 401 });
    prisma.authSession.findUnique.mockResolvedValueOnce({
      id: 's1', revokedAt: null, expiresAt: new Date(Date.now() + 60_000),
      csrfDigest: 'csrf', user,
    });
    const request = {
      headers: { cookie: 'toranj_session=x' },
    } as AuthenticatedRequest;
    await expect(service.authenticate(request)).resolves.toMatchObject({
      sessionId: 's1',
      account: { id: 'u1' },
    });
    expect(request.auth).toBeDefined();
  });

  it('rejects revoked, expired, and inactive sessions', async () => {
    const prisma = prismaMock();
    const service = new IdentityService(prisma as never);
    const base = {
      id: 's1', revokedAt: null, expiresAt: new Date(Date.now() + 60_000),
      csrfDigest: 'csrf', user,
    };
    for (const session of [
      { ...base, revokedAt: new Date() },
      { ...base, expiresAt: new Date(0) },
      { ...base, user: { ...user, status: 'DISABLED' } },
    ]) {
      prisma.authSession.findUnique.mockResolvedValueOnce(session);
      await expect(
        service.authenticate({ headers: { cookie: 'toranj_session=x' } } as AuthenticatedRequest),
      ).rejects.toMatchObject({ status: 401 });
    }
  });

  it('rejects missing CSRF proof without revoking the session', async () => {
    const prisma = prismaMock();
    const request = { headers: {}, auth: { account: user, sessionId: 's1', csrfDigest: 'digest' } } as unknown as AuthenticatedRequest;
    await expect(new IdentityService(prisma as never).logout(request, { clearCookie: vi.fn() } as never)).rejects.toMatchObject({ status: 401 });
    expect(prisma.authSession.update).not.toHaveBeenCalled();
  });

  it('accepts matching CSRF proof, logs out, and clears both cookies', async () => {
    const prisma = prismaMock();
    prisma.authSession.update.mockResolvedValue({});
    const token = 'csrf-token';
    const request = {
      headers: {
        cookie: `toranj_session=session; toranj_csrf=${token}`,
        'x-csrf-token': token,
      },
      auth: { account: user, sessionId: 's1', csrfDigest: (await import('./identity.security.js')).digestToken(token) },
    } as unknown as AuthenticatedRequest;
    const response = { clearCookie: vi.fn() };
    await new IdentityService(prisma as never).logout(request, response as never);
    expect(prisma.authSession.update).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 's1' } }),
    );
    expect(response.clearCookie).toHaveBeenCalledTimes(2);
  });

  it('rejects malformed CSRF header variants', () => {
    const service = new IdentityService(prismaMock() as never);
    const base = { account: user, sessionId: 's1', csrfDigest: 'wrong' };
    for (const headers of [
      { cookie: 'toranj_csrf=csrf', 'x-csrf-token': ['csrf'] },
      { cookie: 'toranj_csrf=csrf', 'x-csrf-token': 'other' },
      { cookie: 'toranj_csrf=csrf', 'x-csrf-token': 'csrf' },
    ]) {
      expect(() => service.assertCsrf({ headers, auth: base } as unknown as AuthenticatedRequest)).toThrow();
    }
  });

  it('fails closed when an administrator already exists', async () => {
    const prisma = prismaMock();
    prisma.user.count.mockResolvedValue(1);
    await expect(new IdentityService(prisma as never).bootstrapAdmin('09123456789', 'Admin', 'strong-password')).rejects.toThrow('ADMIN_ALREADY_EXISTS');
    expect(prisma.securityAuditEvent.create).not.toHaveBeenCalled();
  });

  it('bootstraps by promoting an existing user or creating a new administrator', async () => {
    const existingPrisma = prismaMock();
    existingPrisma.user.count.mockResolvedValue(0);
    existingPrisma.user.findUnique.mockResolvedValue(user);
    existingPrisma.user.update.mockResolvedValue({ ...user, role: 'ADMIN' });
    existingPrisma.securityAuditEvent.create.mockResolvedValue({});
    await expect(
      new IdentityService(existingPrisma as never).bootstrapAdmin(
        '09123456789', ' Admin ', 'strong-password',
      ),
    ).resolves.toEqual({ id: 'u1' });
    expect(existingPrisma.user.update).toHaveBeenCalledOnce();

    const newPrisma = prismaMock();
    newPrisma.user.count.mockResolvedValue(0);
    newPrisma.user.findUnique.mockResolvedValue(null);
    newPrisma.user.create.mockResolvedValue({ ...user, id: 'admin-2', role: 'ADMIN' });
    newPrisma.securityAuditEvent.create.mockResolvedValue({});
    await expect(
      new IdentityService(newPrisma as never).bootstrapAdmin(
        '09123456789', 'Admin', 'strong-password',
      ),
    ).resolves.toEqual({ id: 'admin-2' });
    expect(newPrisma.user.create).toHaveBeenCalledOnce();
  });

  it('updates profile with CSRF check and handles duplicate email conflicts', async () => {
    const { digestToken } = await import('./identity.security.js');
    const prisma = prismaMock();
    prisma.user.update.mockResolvedValue({ ...user, displayName: 'نام جدید', email: 'new@example.com', companyName: 'ترنج' });
    prisma.securityAuditEvent.create.mockResolvedValue({});
    const service = new IdentityService(prisma as never);

    const invalidReq = { headers: {}, auth: { account: { id: 'u1' }, sessionId: 's1', csrfDigest: digestToken('tok') } } as unknown as AuthenticatedRequest;
    await expect(service.updateProfile(invalidReq, { displayName: 'نام جدید' })).rejects.toMatchObject({ status: 401 });

    const validReq = {
      headers: { cookie: 'toranj_csrf=tok', 'x-csrf-token': 'tok' },
      auth: { account: { id: 'u1' }, sessionId: 's1', csrfDigest: digestToken('tok') },
    } as unknown as AuthenticatedRequest;
    const updated = await service.updateProfile(validReq, { displayName: ' نام جدید ', email: 'NEW@Example.com', companyName: ' ترنج ' });
    expect(updated).toMatchObject({ displayName: 'نام جدید', email: 'new@example.com', companyName: 'ترنج' });

    prisma.user.update.mockRejectedValueOnce({ code: 'P2002' });
    await expect(service.updateProfile(validReq, { displayName: 'نام جدید', email: 'dup@example.com' })).rejects.toMatchObject({ status: 409 });
  });

  it('verifies current password before changing password and rotates sessions', async () => {
    const { digestToken } = await import('./identity.security.js');
    const prisma = prismaMock();
    const oldHash = await hashPassword('old-strong-password');
    prisma.user.findUnique.mockResolvedValue({ ...user, password: { passwordHash: oldHash } });
    (prisma as unknown as { passwordCredential: { upsert: ReturnType<typeof vi.fn> } }).passwordCredential = { upsert: vi.fn().mockResolvedValue({}) };
    prisma.authSession.updateMany.mockResolvedValue({ count: 1 });
    prisma.authSession.create.mockResolvedValue({});
    prisma.securityAuditEvent.create.mockResolvedValue({});
    const service = new IdentityService(prisma as never);
    const req = {
      headers: { cookie: 'toranj_csrf=tok', 'x-csrf-token': 'tok' },
      auth: { account: { id: 'u1' }, sessionId: 's1', csrfDigest: digestToken('tok') },
    } as unknown as AuthenticatedRequest;
    const res = { cookie: vi.fn() } as never;

    await expect(service.changePassword(req, { currentPassword: 'wrong-password', newPassword: 'new-strong-password' }, res)).rejects.toMatchObject({ status: 400 });
    await expect(service.changePassword(req, { currentPassword: 'old-strong-password', newPassword: 'new-strong-password' }, res)).resolves.toEqual({ ok: true });
    expect(prisma.authSession.updateMany).toHaveBeenCalledOnce();
    expect(prisma.authSession.create).toHaveBeenCalledOnce();
  });

  it('prevents account enumeration on SMS password reset requests and hashes OTP', async () => {
    const prisma = prismaMock() as ReturnType<typeof prismaMock> & {
      passwordResetToken: { findFirst: ReturnType<typeof vi.fn>; updateMany: ReturnType<typeof vi.fn>; create: ReturnType<typeof vi.fn> };
    };
    prisma.passwordResetToken = { findFirst: vi.fn().mockResolvedValue(null), updateMany: vi.fn().mockResolvedValue({ count: 0 }), create: vi.fn().mockResolvedValue({}) };
    const notifications = { notifyPasswordResetOtp: vi.fn().mockResolvedValue(undefined) };
    const service = new IdentityService(prisma as never, notifications as never);

    prisma.user.findUnique.mockResolvedValueOnce(null);
    const unknownRes = await service.requestSmsPasswordReset({ mobile: '09120000001' }, '127.0.0.1');
    expect(unknownRes.accepted).toBe(true);
    expect(notifications.notifyPasswordResetOtp).not.toHaveBeenCalled();

    prisma.user.findUnique.mockResolvedValueOnce(user);
    const activeRes = await service.requestSmsPasswordReset({ mobile: '09123456789' }, '127.0.0.2');
    expect(activeRes).toEqual(unknownRes);
    expect(notifications.notifyPasswordResetOtp).toHaveBeenCalledOnce();
    const sentOtp = notifications.notifyPasswordResetOtp.mock.calls[0][0].otpCode;
    expect(sentOtp).toMatch(/^\d{6}$/);
    const createdToken = prisma.passwordResetToken.create.mock.calls[0][0].data;
    expect(createdToken.tokenHash).not.toContain(sentOtp);
    expect(createdToken.channel).toBe('SMS_OTP');
  });

  it('locks SMS OTP after 5 failed attempts and revokes sessions on valid OTP reset', async () => {
    const { digestToken } = await import('./identity.security.js');
    const prisma = prismaMock() as ReturnType<typeof prismaMock> & {
      passwordResetToken: { findFirst: ReturnType<typeof vi.fn>; update: ReturnType<typeof vi.fn>; updateMany: ReturnType<typeof vi.fn> };
      passwordCredential: { upsert: ReturnType<typeof vi.fn> };
    };
    const tokenHash = digestToken('sms-otp:u1:654321');
    prisma.user.findUnique.mockResolvedValue(user);
    prisma.passwordCredential = { upsert: vi.fn().mockResolvedValue({}) };
    prisma.authSession.updateMany.mockResolvedValue({ count: 2 });
    prisma.securityAuditEvent.create.mockResolvedValue({});
    prisma.passwordResetToken = {
      findFirst: vi.fn(),
      update: vi.fn().mockResolvedValue({}),
      updateMany: vi.fn().mockResolvedValue({ count: 1 }),
    };

    const service = new IdentityService(prisma as never);
    prisma.passwordResetToken.findFirst.mockResolvedValueOnce({
      id: 'otp-1',
      userId: 'u1',
      channel: 'SMS_OTP',
      tokenHash,
      expiresAt: new Date(Date.now() + 60_000),
      usedAt: null,
      attemptCount: 4,
      maxAttempts: 5,
    });
    await expect(service.resetPasswordWithSmsOtp({ mobile: '09123456789', otp: '000000', newPassword: 'new-strong-password' }, '127.0.0.3'))
      .rejects.toMatchObject({ status: 400 });
    expect(prisma.passwordResetToken.update).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ attemptCount: 5, usedAt: expect.any(Date) }),
    }));

    prisma.passwordResetToken.findFirst.mockResolvedValueOnce({
      id: 'otp-2',
      userId: 'u1',
      channel: 'SMS_OTP',
      tokenHash,
      expiresAt: new Date(Date.now() + 60_000),
      usedAt: null,
      attemptCount: 0,
      maxAttempts: 5,
    });
    await expect(service.resetPasswordWithSmsOtp({ mobile: '09123456789', otp: '654321', newPassword: 'new-strong-password' }, '127.0.0.4'))
      .resolves.toEqual({ ok: true });
    expect(prisma.authSession.updateMany).toHaveBeenCalledWith(expect.objectContaining({ where: { userId: 'u1', revokedAt: null } }));
  });

  it('issues single-use admin reset link and consumes it atomically on password reset', async () => {
    const prisma = prismaMock() as ReturnType<typeof prismaMock> & {
      passwordResetToken: { findUnique: ReturnType<typeof vi.fn>; updateMany: ReturnType<typeof vi.fn>; create: ReturnType<typeof vi.fn> };
      passwordCredential: { upsert: ReturnType<typeof vi.fn> };
    };
    prisma.passwordResetToken = {
      findUnique: vi.fn(),
      updateMany: vi.fn().mockResolvedValue({ count: 1 }),
      create: vi.fn().mockResolvedValue({}),
    };
    prisma.passwordCredential = { upsert: vi.fn().mockResolvedValue({}) };
    prisma.authSession.updateMany.mockResolvedValue({ count: 1 });
    prisma.securityAuditEvent.create.mockResolvedValue({});
    prisma.user.findUnique.mockResolvedValue(user);

    const service = new IdentityService(prisma as never);
    const issued = await service.createAdminPasswordResetLink('u1', 'admin-1');
    expect(issued.resetPath).toMatch(/^\/auth\/reset-password\?token=/);
    const rawToken = decodeURIComponent(issued.resetPath.split('token=')[1]);
    const storedHash = prisma.passwordResetToken.create.mock.calls[0][0].data.tokenHash;
    expect(storedHash).not.toBe(rawToken);

    prisma.passwordResetToken.findUnique.mockResolvedValueOnce({
      id: 'link-1',
      userId: 'u1',
      channel: 'ADMIN_LINK',
      tokenHash: storedHash,
      expiresAt: new Date(Date.now() + 60_000),
      usedAt: null,
      user,
    });
    await expect(service.resetPasswordWithToken({ token: rawToken, newPassword: 'brand-new-password' }, '127.0.0.5'))
      .resolves.toEqual({ ok: true });
    expect(prisma.authSession.updateMany).toHaveBeenCalledWith(expect.objectContaining({ where: { userId: 'u1', revokedAt: null } }));
  });

  it('auto-registers a new CUSTOMER via login OTP with profileCompleted=false and hides staff accounts', async () => {
    const { digestToken } = await import('./identity.security.js');
    const prisma = prismaMock() as ReturnType<typeof prismaMock> & {
      loginOtpChallenge: {
        findFirst: ReturnType<typeof vi.fn>;
        updateMany: ReturnType<typeof vi.fn>;
        create: ReturnType<typeof vi.fn>;
        update: ReturnType<typeof vi.fn>;
      };
    };
    prisma.loginOtpChallenge = {
      findFirst: vi.fn().mockResolvedValue(null),
      updateMany: vi.fn().mockResolvedValue({ count: 1 }),
      create: vi.fn().mockResolvedValue({}),
      update: vi.fn().mockResolvedValue({}),
    };
    const notifications = { notifyLoginOtp: vi.fn().mockResolvedValue(undefined) };
    const service = new IdentityService(prisma as never, notifications as never);

    // Inactive accounts get generic ok without sending OTP
    prisma.user.findUnique.mockResolvedValueOnce({ id: 'susp-1', role: 'CUSTOMER', status: 'SUSPENDED' });
    const inactiveRes = await service.requestLoginOtp({ mobile: '09120000008' }, '127.0.0.10');
    expect(inactiveRes.ok).toBe(true);
    expect(notifications.notifyLoginOtp).not.toHaveBeenCalled();

    // Active staff accounts may receive login OTP
    prisma.user.findUnique.mockResolvedValueOnce({ id: 'admin-1', role: 'ADMIN', status: 'ACTIVE' });
    const staffRes = await service.requestLoginOtp({ mobile: '09120000009' }, '127.0.0.10');
    expect(staffRes.ok).toBe(true);
    expect(notifications.notifyLoginOtp).toHaveBeenCalledOnce();
    notifications.notifyLoginOtp.mockClear();

    // New customer gets OTP challenge (hashed, not plaintext)
    prisma.user.findUnique.mockResolvedValueOnce(null);
    const reqRes = await service.requestLoginOtp({ mobile: '09351112233' }, '127.0.0.11');
    expect(reqRes.ok).toBe(true);
    expect(notifications.notifyLoginOtp).toHaveBeenCalledOnce();
    const sentOtp = notifications.notifyLoginOtp.mock.calls[0][0].otpCode;
    expect(sentOtp).toMatch(/^\d{6}$/);
    const createdChallenge = prisma.loginOtpChallenge.create.mock.calls[0][0].data;
    expect(createdChallenge.codeHash).not.toContain(sentOtp);

    // Verify creates CUSTOMER with profileCompleted=false and sets cookies
    prisma.loginOtpChallenge.findFirst.mockResolvedValueOnce({
      id: 'chg-1',
      mobile: '+989351112233',
      codeHash: digestToken(`login-otp:+989351112233:${sentOtp}`),
      expiresAt: new Date(Date.now() + 60_000),
      consumedAt: null,
      attemptCount: 0,
      maxAttempts: 5,
    });
    prisma.user.findUnique.mockResolvedValueOnce(null);
    prisma.user.create.mockResolvedValueOnce({
      ...user,
      id: 'cust-new',
      mobile: '+989351112233',
      displayName: 'کاربر ترنج',
      role: 'CUSTOMER',
      profileCompleted: false,
    });
    const response = { cookie: vi.fn() };
    const verified = await service.verifyLoginOtp(
      { mobile: '09351112233', otp: sentOtp },
      '127.0.0.11',
      undefined,
      response as never,
    );
    expect(verified.requiresProfileCompletion).toBe(true);
    expect(verified.account.role).toBe('CUSTOMER');
    expect(verified.account.profileCompleted).toBe(false);
    expect(response.cookie).toHaveBeenCalledTimes(2);
  });

  it('locks login OTP after max wrong attempts and marks profile complete on completeProfile', async () => {
    const { digestToken } = await import('./identity.security.js');
    const prisma = prismaMock() as ReturnType<typeof prismaMock> & {
      loginOtpChallenge: {
        findFirst: ReturnType<typeof vi.fn>;
        update: ReturnType<typeof vi.fn>;
        updateMany: ReturnType<typeof vi.fn>;
      };
    };
    prisma.loginOtpChallenge = {
      findFirst: vi.fn().mockResolvedValueOnce({
        id: 'chg-lock',
        mobile: '+989351112233',
        codeHash: digestToken('login-otp:+989351112233:123456'),
        expiresAt: new Date(Date.now() + 60_000),
        consumedAt: null,
        attemptCount: 4,
        maxAttempts: 5,
      }),
      update: vi.fn().mockResolvedValue({}),
      updateMany: vi.fn().mockResolvedValue({ count: 1 }),
    };
    const service = new IdentityService(prisma as never);
    await expect(
      service.verifyLoginOtp({ mobile: '09351112233', otp: '000000' }, '127.0.0.12', undefined, { cookie: vi.fn() } as never),
    ).rejects.toMatchObject({ status: 400 });
    expect(prisma.loginOtpChallenge.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ attemptCount: 5, consumedAt: expect.any(Date) }),
      }),
    );

    const csrfToken = 'csrf-token-val';
    prisma.user.update.mockResolvedValueOnce({
      ...user,
      displayName: 'مهدی رضایی',
      companyName: 'ترنج',
      profileCompleted: true,
    });
    const completed = await service.completeProfile(
      {
        headers: { cookie: `toranj_csrf=${csrfToken}`, 'x-csrf-token': csrfToken },
        auth: { account: { ...user, role: 'CUSTOMER', status: 'ACTIVE', capabilities: [] }, sessionId: 's1', csrfDigest: digestToken(csrfToken) },
      } as never,
      { displayName: 'مهدی رضایی', companyName: 'ترنج' },
    );
    expect(completed.profileCompleted).toBe(true);
    expect(completed.displayName).toBe('مهدی رضایی');
  });
});
