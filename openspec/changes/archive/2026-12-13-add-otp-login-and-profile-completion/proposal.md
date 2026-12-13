# Proposal: add-otp-login-and-profile-completion

## Why
Customers arriving from product, service, or material pages should be able to sign in quickly using only their Iranian mobile number and an SMS OTP code (using the Kavenegar `otp` template), without filling out a full password-based registration form first.

Per approved Option A:
- If the mobile number is new, verifying the OTP automatically creates an active `CUSTOMER` account marked `profileCompleted: false`.
- The customer completes a short 2-field profile screen (`displayName` required, `companyName` / `email` optional) before continuing to their preserved `next` destination (e.g., `/inquiry/product?slug=...`).
- Returning users with `profileCompleted: true` go directly to their destination.
- Privileged staff accounts (`ADMIN`, `SALES`, `OPERATOR`) remain on password login only to reduce SIM-swap risk.

## What Changes
- **Schema & Migration (additive):**
  - Add `profileCompleted Boolean @default(true)` to `User` (existing users remain complete).
  - Add `LoginOtpChallenge` model (`id`, `mobile`, `codeHash`, `expiresAt`, `consumedAt`, `attemptCount`, `maxAttempts`, `ip`, `createdAt`) indexed by `[mobile, consumedAt, createdAt]`.
- **Backend Identity API:**
  - `POST /api/v1/auth/otp/request`: validates & normalizes mobile, enforces per-IP/per-mobile rate limit + 60s resend cooldown, hashes 6-digit OTP (`SHA-256` with server salt/mobile), stores `LoginOtpChallenge`, dispatches SMS via `NotificationService.notifyLoginOtp` (never returns raw OTP or reveals whether the account exists).
  - `POST /api/v1/auth/otp/verify`: verifies OTP (constant-time hash check, expiry 5 min, max 5 attempts), creates `CUSTOMER` account (`profileCompleted: false`, placeholder `displayName: 'کاربر ترنج'`) if missing, blocks non-`ACTIVE` or non-`CUSTOMER` accounts with a generic/safe error, rotates/creates session cookie via existing auth session mechanism, and returns `{ account, requiresProfileCompletion }`.
  - `POST /api/v1/auth/complete-profile` (`@UseGuards(AuthGuard)`): validates `displayName` (min 2 chars), optional `companyName` & `email`, sets `profileCompleted: true`, audits `PROFILE_COMPLETED`, and returns updated account.
  - Include `profileCompleted` on `AccountSummary` / `auth/me` responses (defaulting cleanly to `true` in existing guards/fixtures when absent).
- **Frontend UX:**
  - `/auth/login`: add OTP login flow (default mode: mobile → «دریافت کد تأیید» → 6-digit code → «ورود») alongside existing «ورود با رمز عبور», preserving `next` query string throughout.
  - `/auth/complete-profile`: concise, private (`noindex`, `no-store`) Persian RTL onboarding screen for authenticated customers with `profileCompleted === false`; saves name (+ optional company/email) and redirects safely to the preserved `next` path (or `/account`).
  - `/inquiry/require-account.ts`: if authenticated with `profileCompleted === false`, redirect to `/auth/complete-profile?next=<encodedPath>`.
- **Validation & Tests:**
  - Backend unit tests covering new user auto-registration, returning customer login, privileged account blocking, cooldown/rate-limit, wrong/expired/max-attempts OTP, profile completion, and no raw OTP logging.
  - Frontend tests for OTP login UI, complete-profile flow, and `next` redirect preservation.

## Impact
- Additive migration only; password login and registration remain intact and backwards compatible.
- No raw OTP codes or API keys are ever persisted in plaintext or logged.
