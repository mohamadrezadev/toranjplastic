# account-profile Specification

## Purpose
TBD - created by archiving change add-account-profile-and-search. Update Purpose after archive.
## Requirements
### Requirement: Customer profile viewing and editing
Authenticated users MUST be able to view their mobile number, display name, email, and company name on `/account/profile`, and update `displayName`, `email`, and `companyName` via `PATCH /api/v1/auth/me` with CSRF and origin enforcement. Private pages and responses MUST use `noindex` and `no-store`.

#### Scenario: Authenticated user updates profile
- **WHEN** an authenticated user submits valid `displayName`, `email`, and `companyName` with valid CSRF and Origin headers to `PATCH /api/v1/auth/me`
- **THEN** the backend updates the user record, records `PROFILE_UPDATED`, and returns the updated `AuthAccount` with `Cache-Control: no-store`.

#### Scenario: Unauthenticated or forged-origin profile update is rejected
- **WHEN** an unauthenticated caller or a caller with an invalid Origin/CSRF header calls `PATCH /api/v1/auth/me`
- **THEN** the backend rejects the request with `401` or `403` and does not modify the database.

### Requirement: Password change with current password verification
Authenticated users MUST be able to change their password via `POST /api/v1/auth/change-password` by providing `currentPassword` and `newPassword` (10..128 chars).

#### Scenario: Valid current password updates password and revokes other sessions
- **WHEN** an authenticated user submits the correct `currentPassword` and a valid `newPassword`
- **THEN** the backend hashes and stores the new password, revokes prior sessions, issues a fresh session + CSRF cookie, and records `PASSWORD_CHANGED`.

#### Scenario: Wrong current password is rejected
- **WHEN** an authenticated user submits an incorrect `currentPassword`
- **THEN** the backend rejects the request with `400` (`INVALID_CURRENT_PASSWORD`) and keeps the existing password unchanged.

