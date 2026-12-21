# otp-login Specification

## Purpose
TBD - created by archiving change add-otp-login-and-profile-completion. Update Purpose after archive.
## Requirements
### Requirement: Passwordless SMS OTP login and customer auto-registration
The backend SHALL allow customers to request a 6-digit SMS OTP (`POST /api/v1/auth/otp/request`) and verify it (`POST /api/v1/auth/otp/verify`) using Kavenegar template `otp` (or mock fallback). If no account exists for a valid mobile number, OTP verification SHALL atomically create an active `CUSTOMER` account with `profileCompleted: false` and establish a session cookie.

#### Scenario: New customer signs in with OTP
- **WHEN** an unregistered customer requests an OTP for a valid Iranian mobile and submits the correct 6-digit code before expiration
- **THEN** the backend SHALL create a `CUSTOMER` account with `profileCompleted: false`, issue an authenticated session cookie, and return `requiresProfileCompletion: true`

#### Scenario: Returning customer signs in with OTP
- **WHEN** an existing active `CUSTOMER` account with `profileCompleted: true` verifies a valid OTP
- **THEN** the backend SHALL issue a session cookie and return `requiresProfileCompletion: false`

#### Scenario: Active staff accounts may sign in with OTP
- **WHEN** an OTP request or verification targets an active `ADMIN`, `SALES`, or `OPERATOR` account
- **THEN** `/auth/otp/request` SHALL send an OTP challenge using the configured provider, and `/auth/otp/verify` SHALL issue a session cookie preserving the account's existing role

#### Scenario: Inactive accounts cannot sign in via OTP
- **WHEN** an OTP request or verification targets a `SUSPENDED` or `DISABLED` account
- **THEN** `/auth/otp/request` SHALL return a generic success response without leaking account status and MUST NOT send an OTP, and `/auth/otp/verify` SHALL reject with a generic error

### Requirement: Required short profile completion (Option A)
Authenticated customers with `profileCompleted: false` SHALL complete their `displayName` (and optional `companyName`/`email`) via `/auth/complete-profile` (`POST /api/v1/auth/complete-profile`) before proceeding to inquiry submission.

#### Scenario: Customer completes profile and returns to inquiry
- **WHEN** a new OTP customer navigates to `/inquiry/product?slug=industrial-basket`
- **THEN** they SHALL be redirected to `/auth/complete-profile?next=%2Finquiry%2Fproduct%3Fslug%3Dindustrial-basket`, and after submitting a valid display name they SHALL return to `/inquiry/product?slug=industrial-basket` with `profileCompleted: true`

### Requirement: OTP security, rate limiting, and secret hygiene
The backend MUST hash OTP codes with SHA-256, enforce 60-second resend cooldown, 5-minute TTL, and max 5 verification attempts, and MUST never log or return raw OTP codes.

#### Scenario: Exceeded verification attempts invalidate the challenge
- **WHEN** a user submits an incorrect OTP 5 times for the same challenge
- **THEN** the challenge SHALL be marked consumed and subsequent attempts with even the original code SHALL be rejected

### Requirement: Dedicated OTP entry route compatibility
The frontend SHALL expose `/auth/otp` (`noindex, nofollow`, `no-store`) so direct navigation to `/auth/otp` enforces authenticated-session redirect rules and routes unauthenticated visitors to `/auth/login?mode=otp` while preserving `next`, `sent`, `mobile`, and `error` query parameters.

#### Scenario: Unauthenticated visitor navigates directly to /auth/otp
- **WHEN** an unauthenticated visitor opens `/auth/otp?next=%2Finquiry%2Fproduct&mobile=09123456789`
- **THEN** the server SHALL redirect to `/auth/login?mode=otp&mobile=09123456789&next=%2Finquiry%2Fproduct` (parameter order normalized) and render the OTP login flow

#### Scenario: Authenticated visitor navigates directly to /auth/otp
- **WHEN** an authenticated user visits `/auth/otp`
- **THEN** the server SHALL apply the authenticated-user redirect rules (`/auth/complete-profile`, `/admin`, or `/account`) before rendering OTP login

