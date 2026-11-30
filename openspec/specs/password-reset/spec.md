# password-reset Specification

## Purpose
TBD - created by archiving change add-password-reset. Update Purpose after archive.
## Requirements
### Requirement: Self-service SMS OTP password reset request
The identity service SHALL expose `POST /api/v1/auth/forgot-password/sms` with `Cache-Control: no-store` and origin validation. It SHALL normalize Iranian mobile numbers (`+98`/`09` to `09xxxxxxxxx`), enforce rate limits per IP and per normalized phone number, and always return a generic 200 acknowledgement message regardless of whether the account exists or is disabled (anti-enumeration). For active accounts with a matching phone number, it SHALL invalidate prior active SMS OTP tokens for that user, generate a 6-digit OTP, store only its SHA-256 hash in `PasswordResetToken` with a 5-minute expiration and max 5 attempts, and dispatch `PASSWORD_RESET_OTP` via `NotificationService`.

#### Scenario: Existing active account requests SMS OTP
- **WHEN** an active user submits a valid mobile number to `POST /api/v1/auth/forgot-password/sms`
- **THEN** the backend stores a SHA-256 hashed 6-digit OTP token with `channel = SMS_OTP`, dispatches `PASSWORD_RESET_OTP` SMS, and returns a generic 200 response without exposing the OTP or user existence

#### Scenario: Unknown mobile number requests SMS OTP
- **WHEN** a mobile number not linked to any active account is submitted to `POST /api/v1/auth/forgot-password/sms`
- **THEN** the backend returns the exact same generic 200 response without dispatching an SMS or leaking account existence

#### Scenario: Repeated SMS OTP requests exceed cooldown or rate limit
- **WHEN** `POST /api/v1/auth/forgot-password/sms` is called before the per-phone cooldown or exceeds the IP rate limit
- **THEN** the backend rejects excessive requests with HTTP 429 or silently throttles without leaking account existence

### Requirement: Self-service SMS OTP verification and password reset
The identity service SHALL expose `POST /api/v1/auth/reset-password/sms` with `Cache-Control: no-store` and origin validation. It SHALL validate the mobile number, 6-digit OTP code, and new password strength (`>= 8` chars, letter + digit). On OTP mismatch, it SHALL increment `attemptCount` and invalidate the token once `attemptCount >= 5`. On valid OTP, it SHALL atomically mark the token consumed (`usedAt`), update `PasswordCredential`, revoke all active `AuthSession` records for the user, and record a `SecurityAuditEvent`.

#### Scenario: Valid SMS OTP resets password and revokes sessions
- **WHEN** a user submits a valid mobile number, matching unexpired 6-digit OTP, and compliant new password
- **THEN** the password hash is updated, the token is marked consumed (`usedAt`), all active sessions for that user are revoked, and a `SecurityAuditEvent` is recorded

#### Scenario: Incorrect SMS OTP increments attempts and locks after 5 tries
- **WHEN** an incorrect OTP is submitted 5 times for an active OTP token
- **THEN** each failure increments `attemptCount`, and on the 5th failure the token is invalidated so subsequent attempts with the original OTP fail

### Requirement: Admin-assisted single-use password reset link
The admin API SHALL allow users with `STAFF_MANAGEMENT` capability (`ADMIN`) to list/search user accounts (including customers and staff) via `GET /api/v1/admin/users` and generate a single-use password reset link via `POST /api/v1/admin/users/:id/password-reset-link` (protected by `CapabilityGuard` and `CsrfGuard`, with `Cache-Control: no-store`). The backend SHALL generate a cryptographically random token, store only its SHA-256 hash in `PasswordResetToken` with `channel = ADMIN_LINK`, a short expiry (default 30 minutes), and `createdByUserId`, invalidate any prior unused `ADMIN_LINK` tokens for that user, record a `SecurityAuditEvent`, and return the one-time reset URL path/link to the admin without setting or viewing the user's password.

#### Scenario: Admin issues a single-use reset link for a customer
- **WHEN** an authenticated `ADMIN` calls `POST /api/v1/admin/users/:id/password-reset-link` with valid CSRF header
- **THEN** the backend creates a hashed single-use `ADMIN_LINK` token expiring in 30 minutes, logs a `SecurityAuditEvent`, and returns the reset URL and expiration timestamp

#### Scenario: Non-admin attempts to issue a reset link
- **WHEN** a `CUSTOMER`, `SALES`, or `OPERATOR` user calls `POST /api/v1/admin/users/:id/password-reset-link`
- **THEN** the backend rejects the request with HTTP 403

### Requirement: Single-use token password reset completion
The identity service SHALL expose `POST /api/v1/auth/reset-password/token` with `Cache-Control: no-store` and origin validation. It SHALL validate the raw token against its SHA-256 hash, check that the token is unexpired and unconsumed (`usedAt IS NULL`), validate new password strength, atomically mark `usedAt`, update `PasswordCredential`, revoke all active `AuthSession` records for the user, and record a `SecurityAuditEvent`.

#### Scenario: Valid single-use token resets password once
- **WHEN** a user submits a valid, unexpired, unused token and compliant new password to `POST /api/v1/auth/reset-password/token`
- **THEN** the password is updated, `usedAt` is set, all active sessions are revoked, and reusing the same token fails with HTTP 400/401

#### Scenario: Expired or consumed token is rejected
- **WHEN** a user submits an expired, unknown, or already-used reset token
- **THEN** the backend rejects the request without modifying the password or leaking account details

### Requirement: Persian RTL Password Reset and Admin UI
The frontend SHALL provide:
- A "فراموشی رمز عبور" link on `/auth/login`.
- `/auth/forgot-password` (`robots: { index: false, follow: true }`) supporting mobile SMS OTP request and OTP verification + new password submission, plus clear B2B guidance to contact support/admin for a reset link if SMS is unavailable.
- `/auth/reset-password` (`robots: { index: false, follow: true }`) reading `?token=...` and allowing the user to set a new password and return to `/auth/login`.
- An admin action on `/admin/staff` (or `/admin/staff` + user recovery table) allowing `ADMIN` to search users (customers and staff), issue a single-use reset link, and copy it to the clipboard.
All new UI views SHALL be Persian, RTL, and responsive at 360px, 390px, 768px, and 1280px.

#### Scenario: Customer completes forgot-password via SMS OTP in UI
- **WHEN** a user navigates from `/auth/login` to `/auth/forgot-password`, requests an OTP, and enters the OTP and new password
- **THEN** the UI displays Persian feedback and redirects or links cleanly to `/auth/login`

