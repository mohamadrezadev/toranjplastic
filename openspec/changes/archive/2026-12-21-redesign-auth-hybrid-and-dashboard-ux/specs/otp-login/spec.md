## ADDED Requirements

### Requirement: Dedicated OTP entry route compatibility
The frontend SHALL expose `/auth/otp` (`noindex, nofollow`, `no-store`) so direct navigation to `/auth/otp` enforces authenticated-session redirect rules and routes unauthenticated visitors to `/auth/login?mode=otp` while preserving `next`, `sent`, `mobile`, and `error` query parameters.

#### Scenario: Unauthenticated visitor navigates directly to /auth/otp
- **WHEN** an unauthenticated visitor opens `/auth/otp?next=%2Finquiry%2Fproduct&mobile=09123456789`
- **THEN** the server SHALL redirect to `/auth/login?mode=otp&mobile=09123456789&next=%2Finquiry%2Fproduct` (parameter order normalized) and render the OTP login flow

#### Scenario: Authenticated visitor navigates directly to /auth/otp
- **WHEN** an authenticated user visits `/auth/otp`
- **THEN** the server SHALL apply the authenticated-user redirect rules (`/auth/complete-profile`, `/admin`, or `/account`) before rendering OTP login
