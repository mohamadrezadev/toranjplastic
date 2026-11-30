## Context

Toranj Plastic uses NestJS (`backend/src/identity/`, `backend/src/notifications/`) and Next.js (`frontend/src/app/auth/`, `frontend/src/app/admin/`) with PostgreSQL + Prisma. Currently, users can register (`POST /api/v1/auth/register`), log in (`POST /api/v1/auth/login/password`), and change password while authenticated (`POST /api/v1/auth/change-password`), but there is no forgot-password / password-reset flow when a user is locked out.

## Goals / Non-Goals

**Goals:**
- Support **both** self-service SMS OTP reset and Admin-Assisted single-use reset links.
- Never store raw OTPs or raw reset tokens in PostgreSQL (SHA-256 hash only).
- Prevent account enumeration on public forgot-password endpoints.
- Revoke all active `AuthSession` rows on password reset and record `SecurityAuditEvent` entries.
- Keep admin-assisted reset zero-knowledge regarding the customer's chosen password (admin only receives a short-lived, single-use URL).

**Non-Goals:**
- Email/SMTP password reset (not configured in v1).
- Live SMS gateway credentials setup (keep `HttpSmsProvider` / `SMS_PROVIDER` interface intact; `NotificationService` already dispatches through `SMS_PROVIDER`).

## Decisions

1. **Unified `PasswordResetToken` Prisma model**
   - Store both `ADMIN_LINK` and `SMS_OTP` tokens in a single `PasswordResetToken` table with `channel` (`'ADMIN_LINK' | 'SMS_OTP'`), `tokenHash` (SHA-256 hex, unique), `userId`, `expiresAt`, `usedAt`, `attemptCount` (default 0), `maxAttempts` (default 5 for OTP, 1 for link), `createdByUserId` (nullable, set for admin-assisted links), and `createdAt`.
   - *Rationale*: Single model avoids schema duplication and allows uniform atomic consumption (`updateMany` where `id`, `usedAt: null`, `expiresAt > now`).

2. **Hashing & Entropy**
   - `ADMIN_LINK`: 32 random bytes (`crypto.randomBytes(32).toString('base64url')`), 30-minute TTL (`PASSWORD_RESET_LINK_TTL_MINUTES`, default 30).
   - `SMS_OTP`: 6-digit numeric code (`crypto.randomInt(100000, 1000000)`), 5-minute TTL (`PASSWORD_RESET_OTP_TTL_MINUTES`, default 5), max 5 failed attempts.
   - Both hashed with SHA-256 before persistence; raw value never stored or logged.

3. **Anti-Enumeration & Rate Limiting**
   - `POST /api/v1/auth/forgot-password/sms` always returns `{ accepted: true, message: 'اگر حساب فعالی با این شماره موبایل ثبت شده باشد، کد تایید ارسال می‌شود.' }` unless the caller exceeds IP rate limits.
   - Per-phone cooldown (60 seconds between active OTP dispatches for the same user) is enforced silently or via rate limit without revealing whether the phone exists.

4. **Admin User Lookup & Reset Link Generation**
   - Existing `StaffController` (`@RequireCapability(CAPABILITIES.STAFF_MANAGEMENT)`) only lists staff (`ADMIN`, `SALES`, `OPERATOR`). Adding `GET /api/v1/admin/users` (supporting optional `?q=` search across phone/email/fullName/companyName) and `POST /api/v1/admin/users/:id/password-reset-link` under `StaffController` (or `AdminUsersController` guarded by `CAPABILITIES.STAFF_MANAGEMENT` + `CsrfGuard`) lets `ADMIN` issue reset links for both customers and staff without exposing `PasswordCredential` or `InternalNote`.

5. **Frontend Routes & UX**
   - `/auth/forgot-password`: Two-step Persian RTL form (1: enter mobile -> request SMS OTP; 2: enter 6-digit OTP + new password -> reset), plus a clear B2B note that customers can also request a single-use reset link from the admin/sales team.
   - `/auth/reset-password`: Reads `?token=...` from query string (shows clear error if missing) and submits `{ token, newPassword }` to `POST /api/v1/auth/reset-password/token`.
   - `/admin/staff`: Adds a "بازیابی رمز عبور کاربران" section where `ADMIN` can search users (customers & staff), click "صدور لینک بازیابی", and copy the generated one-time URL.

## Risks / Trade-offs

- **Mock SMS Provider in Dev/Default**: Until `SMS_PROVIDER` is configured with a real Iranian SMS gateway (`Kavenegar`/`MeliPayamak`), `SMS_OTP` will dispatch through the configured provider (`MockSmsProvider` in test/dev). → Mitigation: Admin-assisted single-use reset link works immediately without any external SMS gateway.
- **Token Leakage in Referer/Logs**: Reset links pass `?token=...` in URL. → Mitigation: `/auth/reset-password` has `robots: { index: false, follow: false }`, `Cache-Control: no-store`, and short 30-minute single-use TTL.
