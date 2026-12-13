# Design: add-otp-login-and-profile-completion

## Key Decisions
1. **Option A (Required short profile completion):**
   - Brand-new OTP users receive `displayName = 'کاربر ترنج'`, `role = 'CUSTOMER'`, `status = 'ACTIVE'`, and `profileCompleted = false`.
   - `verifyOtp` returns `{ account, requiresProfileCompletion: !user.profileCompleted }`.
   - In the frontend, when `requiresProfileCompletion` is true, the user is redirected to `/auth/complete-profile?next=<safeNext>`.
   - `requireInquiryAccount(returnTo)` also redirects authenticated users with `profileCompleted === false` to `/auth/complete-profile?next=<returnTo>` so inquiry submissions always have a real customer name for follow-up and SMS templates.

2. **Account Security & Staff Protection:**
   - Only `CUSTOMER` accounts may complete passwordless OTP login.
   - During `requestLoginOtp`, if the mobile belongs to a non-`ACTIVE` or non-`CUSTOMER` user (`ADMIN`, `SALES`, `OPERATOR`), return the same generic `{ ok: true, expiresInMinutes: 5, cooldownSeconds: 60 }` response without issuing an OTP or leaking account existence/role.
   - During `verifyLoginOtp`, any mismatch, expiry, exceeded attempt limit, non-`ACTIVE` account, or non-`CUSTOMER` account throws `BadRequestException` with the same generic Persian message.

3. **OTP Storage & Reuse:**
   - Uses `SHA-256` hash (`identity-otp:${mobile}:${otpCode}`) stored in `LoginOtpChallenge.codeHash` and verified with `timingSafeEqual`.
   - TTL: 5 minutes; Cooldown: 60 seconds; Max wrong attempts: 5.
   - Uses `NotificationService.notifyLoginOtp` → `KavenegarSmsProvider` template `otp` (falling back to `MockSmsProvider` when unconfigured).
   - Never persists raw OTP codes in `NotificationDelivery` or application logs.

4. **Session & CSRF Compatibility:**
   - Reuses existing `issueSession` / cookie setting logic inside `IdentityService` so OTP login sets the exact same `HttpOnly`, `SameSite=Lax`, `Secure` (env) session cookie and CSRF cookie as password login.
   - `complete-profile` requires `AuthGuard` and checks `assertOrigin(request.headers.origin)`.
