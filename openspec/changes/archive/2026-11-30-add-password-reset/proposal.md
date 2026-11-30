## Why

Customers and staff currently have no recovery path when they forget their password: `/auth/login` has no forgot-password flow, and administrators cannot issue a secure recovery link. In a B2B corporate catalog and inquiry platform, both self-service SMS OTP recovery and admin-assisted single-use reset links are needed so legitimate users can regain access without exposing passwords to administrators or enabling account enumeration.

## What Changes

- **Database schema (`PasswordResetToken`)**: Add a Prisma model storing SHA-256 hashed single-use reset tokens and 6-digit SMS OTP hashes, channel (`ADMIN_LINK` | `SMS_OTP`), expiry timestamps, failed attempt counters, single-use `usedAt` consumption timestamps, and creator/audit metadata.
- **Self-service SMS OTP password reset**:
  - `POST /api/v1/auth/forgot-password/sms`: Accepts a normalized Iranian mobile number (`09xxxxxxxxx`), applies anti-enumeration (always returns a generic 200 response), enforces per-phone/IP cooldown & rate limits, generates a 6-digit OTP, stores its SHA-256 hash with 5-minute TTL and max 5 attempts, and dispatches via `NotificationService` (`PASSWORD_RESET_OTP` template).
  - `POST /api/v1/auth/reset-password/sms`: Validates mobile + 6-digit OTP + new password, increments attempt counter on mismatch, invalidates after 5 failed attempts, updates `PasswordCredential`, revokes all active `AuthSession` records, and records a `SecurityAuditEvent`.
- **Admin-assisted single-use reset link**:
  - `GET /api/v1/admin/customers` (or `GET /api/v1/admin/users` / `StaffController` + customer lookup): Allow `ADMIN` (via `STAFF_MANAGEMENT` or admin capability) to search/list accounts and issue a single-use reset link via `POST /api/v1/admin/users/:id/password-reset-link` (never setting or viewing the customer's final password).
  - `POST /api/v1/auth/reset-password/token`: Validates the single-use token + new password, marks the token consumed atomically (`usedAt`), updates `PasswordCredential`, revokes all active `AuthSession` records, and logs a `SecurityAuditEvent`.
- **Frontend UI (Persian RTL, `noindex` / `no-store`)**:
  - Add "فراموشی رمز عبور" link on `/auth/login`.
  - Add `/auth/forgot-password` page with SMS OTP request + verification/reset step, plus clear guidance to contact sales/admin for admin-assisted reset if needed.
  - Add `/auth/reset-password` page handling `?token=...` single-use reset links with strong password validation and redirect to `/auth/login`.
  - Add Admin UI action in `/admin/staff` (and/or customer account management section) to issue and copy a single-use password reset link for a user.
- **Explicit non-goals**:
  - No email/SMTP password reset in v1 (mobile + admin-assisted B2B recovery only).
  - No e-commerce, cart, payment, or unverified commercial claims.

## Capabilities

### New Capabilities
- `password-reset`: Dual-channel password recovery (self-service SMS OTP and admin-assisted single-use reset link) with SHA-256 token/OTP hashing, anti-enumeration, attempt/rate limiting, atomic single-use consumption, full session revocation, and audit logging.

### Modified Capabilities
- `sms-notifications`: Add `PASSWORD_RESET_OTP` SMS template kind for delivering 6-digit password reset OTP codes without logging the raw code.

## Impact

- `backend/prisma/schema.prisma` & new migration (`PasswordResetToken` model)
- `backend/src/notifications/sms/sms.types.ts` & `notifications.service.ts` (`PASSWORD_RESET_OTP` template)
- `backend/src/identity/` (`IdentityController`, `IdentityService`, `StaffController`/`StaffService`, DTOs, specs)
- `frontend/src/lib/auth.ts` (password reset client functions)
- `frontend/src/app/auth/login/page.tsx`, `frontend/src/app/auth/forgot-password/`, `frontend/src/app/auth/reset-password/`, `frontend/src/app/admin/staff/`
