## ADDED Requirements

### Requirement: Authenticated visitor redirect on authentication entry routes
When an already-authenticated visitor with an active `toranj_session` cookie opens `/auth/login`, `/auth/otp`, `/auth/register`, or `/auth/forgot-password`, the server SHALL perform an uncached (`no-store`) session check and redirect away from the authentication entry form according to account state and role without rendering private data on unauthenticated requests.

#### Scenario: Authenticated customer visits login with or without safe next path
- **WHEN** an authenticated `CUSTOMER` with `profileCompleted: true` visits `/auth/login` (or `/auth/login?next=%2Finquiry%2Fproduct`)
- **THEN** the server SHALL redirect to `/inquiry/product` when `next` is a safe customer path (`/account*` or `/inquiry*`), or to `/account` otherwise

#### Scenario: Authenticated staff member visits auth entry route
- **WHEN** an authenticated `ADMIN`, `SALES`, or `OPERATOR` visits `/auth/login`, `/auth/register`, or `/auth/forgot-password`
- **THEN** the server SHALL redirect to safe `/admin*` `next` or `/admin`

#### Scenario: Authenticated incomplete-profile customer visits auth entry route
- **WHEN** an authenticated account with `profileCompleted: false` visits `/auth/login` or `/auth/otp`
- **THEN** the server SHALL redirect to `/auth/complete-profile` preserving any safe `next` parameter

#### Scenario: Unauthenticated or invalid-session visitor opens auth entry route
- **WHEN** no `toranj_session` cookie is present, OR the session is expired/revoked, OR the backend session check is unavailable
- **THEN** the auth entry page SHALL render its authentication form normally without HTTP 500 or leaking session details
