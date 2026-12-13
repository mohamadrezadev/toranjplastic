# Tasks: add-otp-login-and-profile-completion

## 1. Schema & Migration
- [x] 1.1 Add `profileCompleted Boolean @default(true)` to `User` and add `LoginOtpChallenge` model in `backend/prisma/schema.prisma`.
- [x] 1.2 Create additive SQL migration `backend/prisma/migrations/20261213110000_otp_login_and_profile_completion/migration.sql` and run `pnpm --filter backend db:generate`.

## 2. Backend OTP Login & Profile Completion
- [x] 2.1 Add `notifyLoginOtp` to `NotificationService` using template `PASSWORD_RESET_OTP` (`toranj-login-otp`) without storing/logging raw OTP.
- [x] 2.2 Add DTOs (`RequestLoginOtpDto`, `VerifyLoginOtpDto`), include `profileCompleted` on `PublicAccount`, and implement `requestLoginOtp`, `verifyLoginOtp`, and `completeProfile` in `IdentityService` & `IdentityController`.
- [x] 2.3 Add unit tests in `identity.service.spec.ts` covering new customer auto-signup, returning customer login, privileged/inactive account blocking, cooldown, max attempts, and profile completion.

## 3. Frontend OTP Login & Onboarding UI
- [x] 3.1 Add `profileCompleted` to frontend auth types and add server actions (`requestLoginOtpAction`, `verifyLoginOtpAction`, `completeProfileAction`).
- [x] 3.2 Update `/auth/login` with OTP login mode (phone → code) alongside password login while preserving `next`.
- [x] 3.3 Add `/auth/complete-profile` private onboarding page and update `inquiry/require-account.ts` to redirect incomplete accounts while preserving `next`.
- [x] 3.4 Add frontend unit/component tests for OTP login and profile completion.

## 4. Verification
- [x] 4.1 Run `pnpm --filter backend test` (targeted identity & notifications suites), `pnpm --filter backend typecheck`, `pnpm --filter backend build`.
- [x] 4.2 Run `pnpm --filter frontend test` (targeted auth & inquiry suites), `pnpm --filter frontend lint`, `pnpm --filter frontend typecheck`, `pnpm check:architecture`, `pnpm --filter frontend build`.
- [x] 4.3 Validate OpenSpec (`openspec validate add-otp-login-and-profile-completion`) and mark tasks `[x]`.
