# user-role-management Specification

## Purpose
TBD - created by archiving change add-admin-user-role-management. Update Purpose after archive.
## Requirements
### Requirement: Capability-gated user directory and detail view
The backend SHALL expose bounded, searchable user directory and detail endpoints under `/api/v1/admin/users` and `/api/v1/admin/users/:id` exclusively to active `ADMIN` accounts holding `STAFF_MANAGEMENT`. Responses SHALL carry `Cache-Control: no-store` and explicit safe DTOs omitting password hashes, credentials, sessions, CSRF values, and audit internals.

#### Scenario: Administrator searches and filters all registered users
- **WHEN** an active `ADMIN` requests `GET /api/v1/admin/users` with optional `q`, `role`, `status`, `page`, and `pageSize`
- **THEN** the backend SHALL return matching accounts across all roles (`CUSTOMER`, `ADMIN`, `SALES`, `OPERATOR`) in deterministic order with `total`, `page`, `pageSize`, `pageCount`, and `Cache-Control: no-store`

#### Scenario: Non-Administrator or Customer requests the user directory
- **WHEN** an authenticated `CUSTOMER`, `SALES`, or `OPERATOR` requests `/api/v1/admin/users` or `/api/v1/admin/users/:id`
- **THEN** the backend SHALL return HTTP 403 without disclosing user records, counts, or role history

#### Scenario: Unauthenticated caller requests the user directory
- **WHEN** an unauthenticated caller requests `/api/v1/admin/users`
- **THEN** the backend SHALL return HTTP 401

### Requirement: Authorized role assignment and revocation across all user roles
An active `ADMIN` SHALL be able to assign or change any other user's role among `CUSTOMER`, `ADMIN`, `SALES`, and `OPERATOR` via `PATCH /api/v1/admin/users/:id/role`, and toggle `ACTIVE`/`DISABLED` status via `PATCH /api/v1/admin/users/:id/status`, using CSRF protection and a non-negative `expectedVersion`. The backend SHALL reject self-changes, unchanged target role/status requests, unknown roles or unapproved body fields, stale versions (`USER_VERSION_CONFLICT`), and any mutation that would leave zero active `ADMIN` accounts (`USER_LAST_ADMIN_CONFLICT`).

#### Scenario: Administrator promotes a Customer to Sales
- **WHEN** an active `ADMIN` submits a valid CSRF-protected `PATCH /api/v1/admin/users/:id/role` for a `CUSTOMER` with role `SALES` and matching `expectedVersion`
- **THEN** the user's role SHALL become `SALES`, `version` SHALL increment, active sessions of that user SHALL be revoked, and `UserRoleHistory` plus metadata-only `SecurityAuditEvent` SHALL commit atomically

#### Scenario: Administrator revokes management role back to Customer
- **WHEN** an active `ADMIN` changes an `ADMIN`, `SALES`, or `OPERATOR` account to `CUSTOMER` while at least one other active `ADMIN` remains
- **THEN** the user's role SHALL become `CUSTOMER`, `capabilities` in subsequent responses SHALL be empty, active sessions SHALL be revoked, and any prior Strapi CMS account for `ADMIN`/`OPERATOR` SHALL be deactivated best-effort

#### Scenario: Customer or Staff without STAFF_MANAGEMENT attempts role mutation
- **WHEN** an authenticated `CUSTOMER`, `SALES`, or `OPERATOR` calls `PATCH /api/v1/admin/users/:id/role` or `PATCH /api/v1/admin/users/:id/status`, or supplies forged role headers/fields
- **THEN** the backend SHALL return HTTP 403 and SHALL perform no account, session, history, or audit change

#### Scenario: Missing CSRF token on role or status mutation
- **WHEN** an `ADMIN` sends `PATCH /api/v1/admin/users/:id/role` without a valid matching CSRF header and cookie
- **THEN** the backend SHALL return HTTP 401 and perform no mutation

#### Scenario: Demoting or disabling the last active Administrator
- **WHEN** an `ADMIN` attempts to demote or disable the sole remaining active `ADMIN`
- **THEN** the backend SHALL return HTTP 409 (`USER_LAST_ADMIN_CONFLICT`) and preserve account, version, sessions, and history

### Requirement: Privilege changes revoke affected sessions immediately
Every successful role or status change SHALL atomically revoke all active `AuthSession` rows of the target user inside the same database transaction without revoking the acting Administrator's session.

#### Scenario: Revoked user makes a request with an existing session
- **WHEN** an Administrator revokes a logged-in user's role or disables their account
- **THEN** that user's existing session tokens SHALL immediately fail authentication with HTTP 401 on the next request

### Requirement: Traceable role-change history without PII leakage
Every successful role change (from `/admin/users` or `/admin/staff`) SHALL persist a `UserRoleHistory` entry recording `targetUserId`, `actorId`, `previousRole`, `nextRole`, `resultingVersion`, and server timestamp alongside a metadata-only `SecurityAuditEvent`. `UserRoleHistory` endpoints and DTOs MUST NOT expose passwords, tokens, or actor mobile/email fields.

#### Scenario: Administrator views user role-change history
- **WHEN** an active `ADMIN` requests `GET /api/v1/admin/users/:id` or `GET /api/v1/admin/users/:id/role-history`
- **THEN** the backend SHALL return chronological role transitions (newest first) showing `previousRole`, `nextRole`, `resultingVersion`, `createdAt`, and safe actor identity (`id`, `displayName`, `role`)

### Requirement: Responsive RTL Persian user management UI
The frontend SHALL provide `/admin/users` and `/admin/users/[id]` inside the private (`noindex`, `no-store`) admin shell, visible only when `STAFF_MANAGEMENT` is present. Views SHALL support search, role/status filters, pagination, role assignment/revocation (including `CUSTOMER`), status management, role-change history, proportional non-equal 7-column desktop table widths (`1056px` and `1280px`) with `DirectionalData` for LTR mobile/email, mobile card fallback at `<= 48rem`, and loading/empty/error/conflict/forbidden/focus states in light and dark themes without horizontal overflow at 360, 390, 768, 1056, and 1280 pixels.

#### Scenario: Administrator manages users across required viewports
- **WHEN** an active `ADMIN` opens `/admin/users` and `/admin/users/[id]` in light or dark theme at 360, 390, 768, 1056, or 1280 pixels
- **THEN** all content, proportional desktop tables, mobile cards, forms, and role-history entries SHALL render cleanly in Persian RTL with accessible touch targets, non-clipped controls, and zero horizontal overflow

