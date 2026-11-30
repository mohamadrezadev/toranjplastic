## 1. Database Schema & SMS Notification Support

- [x] 1.1 Add `PasswordResetChannel` enum (`ADMIN_LINK`, `SMS_OTP`) and `PasswordResetToken` model to `backend/prisma/schema.prisma` with indexes on `userId` and `expiresAt`.
- [x] 1.2 Create SQL migration under `backend/prisma/migrations/` for `PasswordResetToken` and run `prisma generate` (via `pnpm --filter backend ...`).
- [x] 1.3 Add `PASSWORD_RESET_OTP` to `SmsTemplateKind` in `backend/src/notifications/sms/sms.types.ts` and support it in `backend/src/notifications/notifications.service.ts` (without logging raw OTP).

## 2. Backend Password Reset & Admin Endpoints

- [x] 2.1 Add DTOs (`ForgotPasswordSmsDto`, `ResetPasswordSmsDto`, `ResetPasswordTokenDto`) in `backend/src/identity/dto/password-reset.dto.ts` with validation and strong password rules.
- [x] 2.2 Implement `requestSmsPasswordReset`, `resetPasswordWithSmsOtp`, `createAdminPasswordResetLink`, and `resetPasswordWithToken` in `backend/src/identity/identity.service.ts` (SHA-256 hashing, anti-enumeration, 60s cooldown, 5-attempt OTP lockout, atomic `usedAt` consumption, full `AuthSession` revocation, and `SecurityAuditEvent` logging).
- [x] 2.3 Expose `POST /api/v1/auth/forgot-password/sms`, `POST /api/v1/auth/reset-password/sms`, and `POST /api/v1/auth/reset-password/token` on `IdentityController` with `Cache-Control: no-store` and origin checks.
- [x] 2.4 Expose `GET /api/v1/admin/users` (search customers & staff) and `POST /api/v1/admin/users/:id/password-reset-link` on `AdminUsersController` (guarded by `CAPABILITIES.STAFF_MANAGEMENT` and `CsrfGuard`).
- [x] 2.5 Add unit and security tests in `backend/src/identity/identity.service.spec.ts` and `backend/src/identity/admin-users.controller.spec.ts` covering SMS OTP flow, anti-enumeration, 5-attempt lockout, single-use admin link, session revocation, and non-admin 403 rejection.

## 3. Frontend Password Reset & Admin UI

- [x] 3.1 Add password reset API helpers (`requestSmsPasswordReset`, `resetPasswordWithSms`, `resetPasswordWithToken`) in `frontend/src/lib/auth.ts` and `listAdminUsers` / `issueAdminPasswordResetLink` in `frontend/src/features/admin-staff/api.ts`.
- [x] 3.2 Add "فراموشی رمز عبور؟" link to `frontend/src/app/auth/login/page.tsx`.
- [x] 3.3 Create `frontend/src/app/auth/forgot-password/page.tsx` for SMS OTP request + verification/reset and B2B admin-assisted guidance (`noindex`).
- [x] 3.4 Create `frontend/src/app/auth/reset-password/page.tsx` for `?token=...` single-use password reset (`noindex`).
- [x] 3.5 Add user search and "صدور لینک بازیابی" (copyable one-time link) UI via `UserResetLinkPanel` in `frontend/src/app/admin/staff/`.

## 4. Verification & Archive

- [x] 4.1 Run `pnpm --filter backend test`, `pnpm --filter backend typecheck`, `pnpm --filter backend build`.
- [x] 4.2 Run `pnpm --filter frontend typecheck`, `pnpm --filter frontend lint`, `pnpm check:architecture`.
- [x] 4.3 Validate OpenSpec change and mark all tasks complete before archiving.
