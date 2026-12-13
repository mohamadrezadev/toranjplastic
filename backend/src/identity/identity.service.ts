import { BadRequestException, ConflictException, HttpException, HttpStatus, Injectable, Logger, NotFoundException, Optional, UnauthorizedException } from '@nestjs/common';
import { randomInt, timingSafeEqual } from 'node:crypto';
import type { Response } from 'express';
import { loadEnvironment } from '../config/environment.js';
import type { User } from '../generated/prisma/client.js';
import { PrismaService } from '../database/prisma.service.js';
import { recordAuditEvent } from '../audit/audit.js';
import { NotificationService } from '../notifications/notifications.service.js';
import { digestToken, hashPassword, normalizeIranianMobile, randomToken, readCookie, verifyPassword } from './identity.security.js';
import type { AuthenticatedRequest, PublicAccount } from './identity.types.js';
import type { RegisterDto } from './dto/register.dto.js';
import type { ChangePasswordDto, UpdateProfileDto } from './dto/profile.dto.js';
import type { AdminUsersQueryDto, ForgotPasswordSmsDto, ResetPasswordSmsDto, ResetPasswordTokenDto } from './dto/password-reset.dto.js';
import type { PasswordLoginDto } from './dto/login.dto.js';
import type { RequestLoginOtpDto, VerifyLoginOtpDto } from './dto/otp-login.dto.js';
import { capabilitiesForRole } from './capabilities.js';

const SESSION_COOKIE = 'toranj_session';
const CSRF_COOKIE = 'toranj_csrf';
const PASSWORD_RESET_OTP_TTL_MINUTES = 5;
const PASSWORD_RESET_OTP_COOLDOWN_MS = 60_000;
const PASSWORD_RESET_OTP_MAX_ATTEMPTS = 5;
const PASSWORD_RESET_LINK_TTL_MINUTES = 30;
const GENERIC_SMS_RESET_RESPONSE = {
  accepted: true,
  message: 'اگر حساب فعالی با این شماره موبایل ثبت شده باشد، کد تایید ارسال می‌شود.',
};
@Injectable()
export class IdentityService {
  private readonly logger = new Logger(IdentityService.name);
  private readonly environment = loadEnvironment(process.env);
  private readonly attempts = new Map<string, { count: number; resetAt: number }>();
  private readonly dummyHash = hashPassword('constant-invalid-password');
  constructor(
    private readonly prisma: PrismaService,
    @Optional() private readonly notifications?: NotificationService,
  ) {}

  toPublic(user: User): PublicAccount {
    return { id: user.id, mobile: user.mobile, displayName: user.displayName, email: user.email, companyName: user.companyName, role: user.role, status: user.status, profileCompleted: user.profileCompleted ?? true, createdAt: user.createdAt, lastLoginAt: user.lastLoginAt, capabilities: capabilitiesForRole(user.role) };
  }

  assertOrigin(origin: string | undefined): void {
    if (origin !== this.environment.frontendOrigin) {
      this.logger.warn(`Origin check failed: received=${origin ? 'mismatch' : 'missing'}`);
      throw new UnauthorizedException('درخواست از مبدأ مجاز ارسال نشده است.');
    }
  }

  private rateLimit(route: string, ip: string, mobile: string): void {
    const key = `${route}:${ip}:${digestToken(mobile)}`;
    const now = Date.now();
    const current = this.attempts.get(key);
    if (!current || current.resetAt <= now) {
      this.attempts.set(key, { count: 1, resetAt: now + this.environment.auth.loginWindowSeconds * 1000 });
      return;
    }
    if (current.count >= this.environment.auth.loginLimit) throw new HttpException('تعداد تلاش‌ها بیش از حد مجاز است.', HttpStatus.TOO_MANY_REQUESTS);
    current.count += 1;
  }

  async register(input: RegisterDto, ip: string): Promise<PublicAccount> {
    const mobile = normalizeIranianMobile(input.mobile);
    this.rateLimit('register', ip, mobile);
    const passwordHash = await hashPassword(input.password);
    try {
      const user = await this.prisma.user.create({ data: { mobile, displayName: input.displayName.trim(), email: input.email?.trim() || null, companyName: input.companyName?.trim() || null, password: { create: { passwordHash } } } });
      return this.toPublic(user);
    } catch (error) {
      if (typeof error === 'object' && error && 'code' in error && error.code === 'P2002') throw new ConflictException('امکان ایجاد حساب با اطلاعات واردشده وجود ندارد.');
      throw error;
    }
  }

  async login(input: PasswordLoginDto, ip: string, cookieHeader: string | undefined, response: Response): Promise<PublicAccount> {
    let mobile: string;
    try { mobile = normalizeIranianMobile(input.mobile); } catch { mobile = '+989000000000'; }
    this.rateLimit('login', ip, mobile);
    const found = await this.prisma.user.findUnique({ where: { mobile }, include: { password: true } });
    const valid = await verifyPassword(found?.password?.passwordHash ?? await this.dummyHash, input.password).catch(() => false);
    if (!found || !valid || found.status !== 'ACTIVE') throw new UnauthorizedException('شماره موبایل یا رمز عبور صحیح نیست.');
    const sessionToken = randomToken();
    const csrfToken = randomToken();
    const expiresAt = new Date(Date.now() + this.environment.auth.sessionDays * 86_400_000);
    const oldToken = readCookie(cookieHeader, SESSION_COOKIE);
    await this.prisma.$transaction([
      ...(oldToken ? [this.prisma.authSession.updateMany({ where: { tokenDigest: digestToken(oldToken), revokedAt: null }, data: { revokedAt: new Date() } })] : []),
      this.prisma.authSession.create({ data: { userId: found.id, tokenDigest: digestToken(sessionToken), csrfDigest: digestToken(csrfToken), expiresAt } }),
      this.prisma.user.update({ where: { id: found.id }, data: { lastLoginAt: new Date() } }),
    ]);
    this.setCookies(response, sessionToken, csrfToken, expiresAt);
    return this.toPublic({ ...found, lastLoginAt: new Date() });
  }

  private setCookies(response: Response, session: string, csrf: string, expires: Date) {
    const common = { secure: this.environment.auth.cookieSecure, sameSite: 'lax' as const, path: '/', expires };
    response.cookie(SESSION_COOKIE, session, { ...common, httpOnly: true });
    response.cookie(CSRF_COOKIE, csrf, { ...common, httpOnly: false });
  }

  issueCsrf(response: Response) {
    const token = randomToken();
    response.cookie(CSRF_COOKIE, token, { httpOnly: false, secure: this.environment.auth.cookieSecure, sameSite: 'lax', path: '/', maxAge: 900_000 });
    return { csrfToken: token };
  }

  async authenticate(request: AuthenticatedRequest) {
    const raw = readCookie(request.headers.cookie, SESSION_COOKIE);
    if (!raw) throw new UnauthorizedException('نشست معتبر نیست.');
    const session = await this.prisma.authSession.findUnique({ where: { tokenDigest: digestToken(raw) }, include: { user: true } });
    if (!session || session.revokedAt || session.expiresAt <= new Date() || session.user.status !== 'ACTIVE') throw new UnauthorizedException('نشست معتبر نیست.');
    request.auth = { account: this.toPublic(session.user), sessionId: session.id, csrfDigest: session.csrfDigest };
    return request.auth;
  }

  assertCsrf(request: AuthenticatedRequest): void {
    const cookie = readCookie(request.headers.cookie, CSRF_COOKIE);
    const header = request.headers['x-csrf-token'];
    if (!cookie || typeof header !== 'string' || cookie !== header || digestToken(cookie) !== request.auth?.csrfDigest) throw new UnauthorizedException('اعتبار درخواست امنیتی تأیید نشد.');
  }

  private loginOtpDigest(mobile: string, otp: string) {
    return digestToken(`login-otp:${mobile}:${otp}`);
  }

  private digestsMatch(a: string, b: string): boolean {
    const left = Buffer.from(a, 'utf8');
    const right = Buffer.from(b, 'utf8');
    if (left.length !== right.length) return false;
    return timingSafeEqual(left, right);
  }

  async requestLoginOtp(input: RequestLoginOtpDto, ip: string): Promise<{ ok: true; expiresInMinutes: number; cooldownSeconds: number; message: string }> {
    const mobile = normalizeIranianMobile(input.mobile);
    this.rateLimit('login-otp-request', ip, mobile);
    const generic = {
      ok: true as const,
      expiresInMinutes: PASSWORD_RESET_OTP_TTL_MINUTES,
      cooldownSeconds: Math.round(PASSWORD_RESET_OTP_COOLDOWN_MS / 1000),
      message: 'اگر امکان ورود پیامکی برای این شماره فعال باشد، کد تأیید ارسال می‌شود.',
    };

    const existingUser = await this.prisma.user.findUnique({
      where: { mobile },
      select: { id: true, role: true, status: true },
    });
    if (existingUser && (existingUser.status !== 'ACTIVE' || existingUser.role !== 'CUSTOMER')) {
      this.logger.warn(
        `Login OTP skipped: account is not eligible (role=${existingUser.role}, status=${existingUser.status})`,
      );
      return generic;
    }

    const now = new Date();
    const latest = await this.prisma.loginOtpChallenge.findFirst({
      where: { mobile, consumedAt: null },
      orderBy: { createdAt: 'desc' },
    });
    if (latest && now.getTime() - latest.createdAt.getTime() < PASSWORD_RESET_OTP_COOLDOWN_MS) {
      this.logger.warn('Login OTP skipped: cooldown active');
      return generic;
    }

    const otpCode = String(randomInt(100_000, 1_000_000));
    const expiresAt = new Date(now.getTime() + PASSWORD_RESET_OTP_TTL_MINUTES * 60_000);
    await this.prisma.$transaction(async (transaction) => {
      await transaction.loginOtpChallenge.updateMany({
        where: { mobile, consumedAt: null },
        data: { consumedAt: now },
      });
      await transaction.loginOtpChallenge.create({
        data: {
          mobile,
          codeHash: this.loginOtpDigest(mobile, otpCode),
          expiresAt,
          maxAttempts: PASSWORD_RESET_OTP_MAX_ATTEMPTS,
          ip: ip.slice(0, 64),
        },
      });
    });

    if (!this.notifications) {
      this.logger.warn('Login OTP skipped: notifications service is not configured');
      return generic;
    }

    this.logger.log(`Login OTP challenge created: dispatching SMS (newAccount=${!existingUser})`);
    await (this.notifications.notifyLoginOtp?.({
      mobile,
      otpCode,
      expiresInMinutes: PASSWORD_RESET_OTP_TTL_MINUTES,
    }) ?? this.notifications.notifyPasswordResetOtp?.({
      mobile,
      otpCode,
      expiresInMinutes: PASSWORD_RESET_OTP_TTL_MINUTES,
    }));

    return generic;
  }

  async verifyLoginOtp(
    input: VerifyLoginOtpDto,
    ip: string,
    cookieHeader: string | undefined,
    response: Response,
  ): Promise<{ account: PublicAccount; requiresProfileCompletion: boolean }> {
    const invalidError = () =>
      new BadRequestException({
        code: 'INVALID_LOGIN_OTP',
        message: 'کد تأیید یا شماره موبایل معتبر نیست یا منقضی شده است.',
      });

    let mobile: string;
    try {
      mobile = normalizeIranianMobile(input.mobile);
    } catch {
      throw invalidError();
    }
    this.rateLimit('login-otp-verify', ip, mobile);

    const now = new Date();
    const challenge = await this.prisma.loginOtpChallenge.findFirst({
      where: { mobile, consumedAt: null, expiresAt: { gt: now } },
      orderBy: { createdAt: 'desc' },
    });
    if (!challenge) throw invalidError();

    if (challenge.attemptCount >= challenge.maxAttempts) {
      await this.prisma.loginOtpChallenge.update({ where: { id: challenge.id }, data: { consumedAt: now } });
      throw invalidError();
    }

    const expectedHash = this.loginOtpDigest(mobile, input.otp.trim());
    if (!this.digestsMatch(expectedHash, challenge.codeHash)) {
      const nextAttempts = challenge.attemptCount + 1;
      await this.prisma.loginOtpChallenge.update({
        where: { id: challenge.id },
        data: {
          attemptCount: nextAttempts,
          ...(nextAttempts >= challenge.maxAttempts ? { consumedAt: now } : {}),
        },
      });
      throw invalidError();
    }

    const existingUser = await this.prisma.user.findUnique({ where: { mobile } });
    if (existingUser && (existingUser.status !== 'ACTIVE' || existingUser.role !== 'CUSTOMER')) {
      await this.prisma.loginOtpChallenge.update({ where: { id: challenge.id }, data: { consumedAt: now } });
      throw invalidError();
    }

    const sessionToken = randomToken();
    const csrfToken = randomToken();
    const expiresAt = new Date(Date.now() + this.environment.auth.sessionDays * 86_400_000);
    const oldToken = readCookie(cookieHeader, SESSION_COOKIE);

    const user = await this.prisma.$transaction(async (transaction) => {
      const consumed = await transaction.loginOtpChallenge.updateMany({
        where: { id: challenge.id, consumedAt: null, expiresAt: { gt: now } },
        data: { consumedAt: now },
      });
      if (consumed.count !== 1) throw invalidError();

      if (oldToken) {
        await transaction.authSession.updateMany({
          where: { tokenDigest: digestToken(oldToken), revokedAt: null },
          data: { revokedAt: now },
        });
      }

      const resolvedUser =
        existingUser
          ? await transaction.user.update({ where: { id: existingUser.id }, data: { lastLoginAt: now } })
          : await transaction.user.create({
              data: {
                mobile,
                displayName: 'کاربر ترنج',
                role: 'CUSTOMER',
                status: 'ACTIVE',
                profileCompleted: false,
                lastLoginAt: now,
              },
            });

      await transaction.authSession.create({
        data: {
          userId: resolvedUser.id,
          tokenDigest: digestToken(sessionToken),
          csrfDigest: digestToken(csrfToken),
          expiresAt,
        },
      });

      await recordAuditEvent(
        transaction,
        existingUser ? 'LOGIN_OTP_SUCCEEDED' : 'REGISTER_OTP_SUCCEEDED',
        resolvedUser.id,
        { channel: 'SMS_OTP' },
      );

      return resolvedUser;
    });

    this.setCookies(response, sessionToken, csrfToken, expiresAt);
    const account = this.toPublic(user);
    return {
      account,
      requiresProfileCompletion: account.profileCompleted === false,
    };
  }

  async completeProfile(request: AuthenticatedRequest, input: UpdateProfileDto): Promise<PublicAccount> {
    this.assertCsrf(request);
    const userId = request.auth!.account.id;
    const email = input.email?.trim().toLowerCase() || null;
    const companyName = input.companyName?.trim() || null;
    const updated = await this.prisma.$transaction(async (transaction) => {
      const user = await transaction.user.update({
        where: { id: userId },
        data: {
          displayName: input.displayName.trim(),
          email,
          companyName,
          profileCompleted: true,
        },
      });
      await recordAuditEvent(transaction, 'PROFILE_COMPLETED', userId, {
        hasEmail: Boolean(email),
        hasCompany: Boolean(companyName),
      });
      return user;
    });
    return this.toPublic(updated);
  }

  async logout(request: AuthenticatedRequest, response: Response) {
    this.assertCsrf(request);
    await this.prisma.authSession.update({ where: { id: request.auth!.sessionId }, data: { revokedAt: new Date() } });
    response.clearCookie(SESSION_COOKIE, { path: '/' });
    response.clearCookie(CSRF_COOKIE, { path: '/' });
  }

  async updateProfile(request: AuthenticatedRequest, input: UpdateProfileDto): Promise<PublicAccount> {
    this.assertCsrf(request);
    const userId = request.auth!.account.id;
    const email = input.email?.trim().toLowerCase() || null;
    const companyName = input.companyName?.trim() || null;
    try {
      const updated = await this.prisma.$transaction(async (transaction) => {
        const user = await transaction.user.update({
          where: { id: userId },
          data: { displayName: input.displayName.trim(), email, companyName },
        });
        await recordAuditEvent(transaction, 'PROFILE_UPDATED', userId, { hasEmail: Boolean(email), hasCompany: Boolean(companyName) });
        return user;
      });
      return this.toPublic(updated);
    } catch (error) {
      if (typeof error === 'object' && error && 'code' in error && error.code === 'P2002') {
        throw new ConflictException({ code: 'EMAIL_CONFLICT', message: 'امکان ثبت این ایمیل وجود ندارد.' });
      }
      throw error;
    }
  }

  async changePassword(request: AuthenticatedRequest, input: ChangePasswordDto, response: Response): Promise<{ ok: true }> {
    this.assertCsrf(request);
    const userId = request.auth!.account.id;
    const found = await this.prisma.user.findUnique({ where: { id: userId }, include: { password: true } });
    const valid = await verifyPassword(found?.password?.passwordHash ?? await this.dummyHash, input.currentPassword).catch(() => false);
    if (!found || !valid) {
      throw new BadRequestException({ code: 'INVALID_CURRENT_PASSWORD', message: 'رمز عبور فعلی صحیح نیست.' });
    }
    const newHash = await hashPassword(input.newPassword);
    const sessionToken = randomToken();
    const csrfToken = randomToken();
    const expiresAt = new Date(Date.now() + this.environment.auth.sessionDays * 86_400_000);
    await this.prisma.$transaction(async (transaction) => {
      await transaction.passwordCredential.upsert({
        where: { userId },
        create: { userId, passwordHash: newHash },
        update: { passwordHash: newHash },
      });
      await transaction.authSession.updateMany({ where: { userId, revokedAt: null }, data: { revokedAt: new Date() } });
      await transaction.authSession.create({
        data: { userId, tokenDigest: digestToken(sessionToken), csrfDigest: digestToken(csrfToken), expiresAt },
      });
      await recordAuditEvent(transaction, 'PASSWORD_CHANGED', userId, {});
    });
    this.setCookies(response, sessionToken, csrfToken, expiresAt);
    return { ok: true };
  }

  private otpDigest(userId: string, otp: string): string {
    return digestToken(`sms-otp:${userId}:${otp}`);
  }

  async requestSmsPasswordReset(input: ForgotPasswordSmsDto, ip: string): Promise<{ accepted: boolean; message: string }> {
    let mobile: string;
    try {
      mobile = normalizeIranianMobile(input.mobile);
    } catch {
      mobile = '+989000000000';
    }
    this.rateLimit('forgot-password-sms', ip, mobile);
    if (mobile === '+989000000000') {
      return GENERIC_SMS_RESET_RESPONSE;
    }

    const found = await this.prisma.user.findUnique({ where: { mobile } });
    if (!found || found.status !== 'ACTIVE') {
      return GENERIC_SMS_RESET_RESPONSE;
    }

    const now = new Date();
    const latest = await this.prisma.passwordResetToken.findFirst({
      where: { userId: found.id, channel: 'SMS_OTP', usedAt: null },
      orderBy: { createdAt: 'desc' },
    });
    if (latest && now.getTime() - latest.createdAt.getTime() < PASSWORD_RESET_OTP_COOLDOWN_MS) {
      return GENERIC_SMS_RESET_RESPONSE;
    }

    const otpCode = String(randomInt(100_000, 1_000_000));
    const expiresAt = new Date(now.getTime() + PASSWORD_RESET_OTP_TTL_MINUTES * 60_000);
    await this.prisma.$transaction(async (transaction) => {
      await transaction.passwordResetToken.updateMany({
        where: { userId: found.id, channel: 'SMS_OTP', usedAt: null },
        data: { usedAt: now },
      });
      await transaction.passwordResetToken.create({
        data: {
          userId: found.id,
          channel: 'SMS_OTP',
          tokenHash: this.otpDigest(found.id, otpCode),
          expiresAt,
          maxAttempts: PASSWORD_RESET_OTP_MAX_ATTEMPTS,
        },
      });
      await recordAuditEvent(transaction, 'PASSWORD_RESET_OTP_REQUESTED', found.id, { channel: 'SMS_OTP' });
    });

    await this.notifications?.notifyPasswordResetOtp({
      mobile: found.mobile,
      otpCode,
      expiresInMinutes: PASSWORD_RESET_OTP_TTL_MINUTES,
    });

    return GENERIC_SMS_RESET_RESPONSE;
  }

  async resetPasswordWithSmsOtp(input: ResetPasswordSmsDto, ip: string): Promise<{ ok: true }> {
    let mobile: string;
    try {
      mobile = normalizeIranianMobile(input.mobile);
    } catch {
      throw new BadRequestException({ code: 'INVALID_OTP_OR_MOBILE', message: 'کد تایید یا شماره موبایل معتبر نیست یا منقضی شده است.' });
    }
    this.rateLimit('reset-password-sms', ip, mobile);

    const now = new Date();
    const found = await this.prisma.user.findUnique({ where: { mobile } });
    if (!found || found.status !== 'ACTIVE') {
      throw new BadRequestException({ code: 'INVALID_OTP_OR_MOBILE', message: 'کد تایید یا شماره موبایل معتبر نیست یا منقضی شده است.' });
    }

    const tokenRecord = await this.prisma.passwordResetToken.findFirst({
      where: { userId: found.id, channel: 'SMS_OTP', usedAt: null, expiresAt: { gt: now } },
      orderBy: { createdAt: 'desc' },
    });
    if (!tokenRecord) {
      throw new BadRequestException({ code: 'INVALID_OTP_OR_MOBILE', message: 'کد تایید یا شماره موبایل معتبر نیست یا منقضی شده است.' });
    }

    if (tokenRecord.attemptCount >= tokenRecord.maxAttempts) {
      await this.prisma.passwordResetToken.update({ where: { id: tokenRecord.id }, data: { usedAt: now } });
      throw new BadRequestException({ code: 'INVALID_OTP_OR_MOBILE', message: 'کد تایید یا شماره موبایل معتبر نیست یا منقضی شده است.' });
    }

    if (this.otpDigest(found.id, input.otp.trim()) !== tokenRecord.tokenHash) {
      const nextAttempts = tokenRecord.attemptCount + 1;
      await this.prisma.passwordResetToken.update({
        where: { id: tokenRecord.id },
        data: {
          attemptCount: nextAttempts,
          ...(nextAttempts >= tokenRecord.maxAttempts ? { usedAt: now } : {}),
        },
      });
      throw new BadRequestException({ code: 'INVALID_OTP_OR_MOBILE', message: 'کد تایید یا شماره موبایل معتبر نیست یا منقضی شده است.' });
    }

    const passwordHash = await hashPassword(input.newPassword);
    await this.prisma.$transaction(async (transaction) => {
      const consumed = await transaction.passwordResetToken.updateMany({
        where: { id: tokenRecord.id, usedAt: null, expiresAt: { gt: now } },
        data: { usedAt: now },
      });
      if (consumed.count !== 1) {
        throw new BadRequestException({ code: 'INVALID_OTP_OR_MOBILE', message: 'کد تایید یا شماره موبایل معتبر نیست یا منقضی شده است.' });
      }
      await transaction.passwordCredential.upsert({
        where: { userId: found.id },
        create: { userId: found.id, passwordHash },
        update: { passwordHash },
      });
      await transaction.authSession.updateMany({ where: { userId: found.id, revokedAt: null }, data: { revokedAt: now } });
      await recordAuditEvent(transaction, 'PASSWORD_RESET_COMPLETED', found.id, { channel: 'SMS_OTP' });
    });

    return { ok: true };
  }

  async resetPasswordWithToken(input: ResetPasswordTokenDto, ip: string): Promise<{ ok: true }> {
    const rawToken = input.token.trim();
    this.rateLimit('reset-password-token', ip, rawToken.slice(0, 16));
    const tokenHash = digestToken(rawToken);
    const now = new Date();

    const tokenRecord = await this.prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });
    if (!tokenRecord || tokenRecord.channel !== 'ADMIN_LINK' || tokenRecord.usedAt || tokenRecord.expiresAt <= now || tokenRecord.user.status !== 'ACTIVE') {
      throw new BadRequestException({ code: 'INVALID_RESET_TOKEN', message: 'لینک بازیابی رمز عبور معتبر نیست یا منقضی شده است.' });
    }

    const passwordHash = await hashPassword(input.newPassword);
    await this.prisma.$transaction(async (transaction) => {
      const consumed = await transaction.passwordResetToken.updateMany({
        where: { id: tokenRecord.id, usedAt: null, expiresAt: { gt: now } },
        data: { usedAt: now },
      });
      if (consumed.count !== 1) {
        throw new BadRequestException({ code: 'INVALID_RESET_TOKEN', message: 'لینک بازیابی رمز عبور معتبر نیست یا منقضی شده است.' });
      }
      await transaction.passwordCredential.upsert({
        where: { userId: tokenRecord.userId },
        create: { userId: tokenRecord.userId, passwordHash },
        update: { passwordHash },
      });
      await transaction.authSession.updateMany({ where: { userId: tokenRecord.userId, revokedAt: null }, data: { revokedAt: now } });
      await recordAuditEvent(transaction, 'PASSWORD_RESET_COMPLETED', tokenRecord.userId, { channel: 'ADMIN_LINK', resetTokenId: tokenRecord.id });
    });

    return { ok: true };
  }

  async listAdminUsers(query: AdminUsersQueryDto): Promise<PublicAccount[]> {
    const q = query.q?.trim();
    const users = await this.prisma.user.findMany({
      where: q
        ? {
            OR: [
              { mobile: { contains: q, mode: 'insensitive' } },
              { displayName: { contains: q, mode: 'insensitive' } },
              { companyName: { contains: q, mode: 'insensitive' } },
              { email: { contains: q, mode: 'insensitive' } },
            ],
          }
        : undefined,
      orderBy: [{ role: 'asc' }, { createdAt: 'desc' }],
      take: 50,
    });
    return users.map((item) => this.toPublic(item));
  }

  async createAdminPasswordResetLink(targetUserId: string, actorId: string): Promise<{ resetPath: string; resetUrl: string; expiresAt: string; expiresInMinutes: number }> {
    const target = await this.prisma.user.findUnique({ where: { id: targetUserId } });
    if (!target) {
      throw new NotFoundException('کاربر مورد نظر پیدا نشد.');
    }
    if (target.status !== 'ACTIVE') {
      throw new BadRequestException('امکان صدور لینک بازیابی برای حساب غیرفعال وجود ندارد.');
    }

    const now = new Date();
    const rawToken = randomToken();
    const tokenHash = digestToken(rawToken);
    const expiresAt = new Date(now.getTime() + PASSWORD_RESET_LINK_TTL_MINUTES * 60_000);

    await this.prisma.$transaction(async (transaction) => {
      await transaction.passwordResetToken.updateMany({
        where: { userId: target.id, channel: 'ADMIN_LINK', usedAt: null },
        data: { usedAt: now },
      });
      await transaction.passwordResetToken.create({
        data: {
          userId: target.id,
          channel: 'ADMIN_LINK',
          tokenHash,
          expiresAt,
          maxAttempts: 1,
          createdByUserId: actorId,
        },
      });
      await recordAuditEvent(transaction, 'ADMIN_PASSWORD_RESET_LINK_ISSUED', actorId, { targetUserId: target.id });
    });

    const resetPath = `/auth/reset-password?token=${encodeURIComponent(rawToken)}`;
    return {
      resetPath,
      resetUrl: `${this.environment.frontendOrigin}${resetPath}`,
      expiresAt: expiresAt.toISOString(),
      expiresInMinutes: PASSWORD_RESET_LINK_TTL_MINUTES,
    };
  }

  async bootstrapAdmin(mobileInput: string, displayName: string, password: string) {
    const mobile = normalizeIranianMobile(mobileInput);
    const passwordHash = await hashPassword(password);
    return this.prisma.$transaction(async (transaction) => {
      if (await transaction.user.count({ where: { role: 'ADMIN' } })) throw new Error('ADMIN_ALREADY_EXISTS');
      const existing = await transaction.user.findUnique({ where: { mobile } });
      const user = existing
        ? await transaction.user.update({ where: { id: existing.id }, data: { role: 'ADMIN', status: 'ACTIVE', displayName: displayName.trim(), password: { upsert: { create: { passwordHash }, update: { passwordHash } } } } })
        : await transaction.user.create({ data: { mobile, displayName: displayName.trim(), role: 'ADMIN', password: { create: { passwordHash } } } });
      await recordAuditEvent(transaction, 'INITIAL_ADMIN_BOOTSTRAPPED', user.id, { source: 'operator-command' });
      return { id: user.id };
    });
  }
}
