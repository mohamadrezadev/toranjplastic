# Design: Admin User & Role Management

## Data Model & Migration
- Add `UserRoleHistory` to `backend/prisma/schema.prisma`:
  - `id` (`String @id @default(cuid())`)
  - `targetUserId` (`String`, FK to `User.id`, `onDelete: Cascade`)
  - `actorId` (`String`, FK to `User.id`, `onDelete: Restrict`)
  - `previousRole` (`UserRole`), `nextRole` (`UserRole`), `resultingVersion` (`Int`), `createdAt` (`DateTime @default(now())`)
  - Indexes on `(targetUserId, createdAt)` and `(actorId, createdAt)`.
- Additive migration `backend/prisma/migrations/20261210120000_user_role_history/migration.sql`.
- Rollback SQL: `DROP TABLE IF EXISTS "UserRoleHistory";` (no changes to existing `User` columns or data).

## Backend API & Concurrency Boundaries
- `AdminUsersController` (`/api/v1/admin/users`) guarded by `@RequireCapability(CAPABILITIES.STAFF_MANAGEMENT)` + `CapabilityGuard`; mutating endpoints additionally guarded by `CsrfGuard`. All routes emit `Cache-Control: no-store`.
- Endpoints:
  - `GET /api/v1/admin/users`: paginated `{ items, page, pageSize, total, pageCount }` supporting `q`, `role`, `status`, `page`, `pageSize`.
  - `GET /api/v1/admin/users/:id`: safe user summary + `capabilities` + latest 50 `roleHistory` rows.
  - `GET /api/v1/admin/users/:id/role-history`: latest 50 `roleHistory` rows.
  - `PATCH /api/v1/admin/users/:id/role`: validates `UserRoleDto` (`CUSTOMER | ADMIN | SALES | OPERATOR`) + `expectedVersion`.
  - `PATCH /api/v1/admin/users/:id/status`: validates `UserStatusMutationDto` (`ACTIVE | DISABLED`) + `expectedVersion`.
  - `POST /api/v1/admin/users/:id/password-reset-link`: preserved unchanged.
- Concurrency & atomicity:
  - Uses the same PostgreSQL transaction advisory lock key (`20261015`) as `StaffService` so concurrent mutations across `/admin/users` and `/admin/staff` cannot race past the last-active-admin invariant.
  - Inside `$transaction`: advisory lock -> existence & version check -> no-op check -> last active admin check -> optimistic `updateMany` -> `authSession.updateMany` (revoke active sessions) -> `userRoleHistory.create` (on role change) -> `recordAuditEvent` (metadata only, no PII).
- Strapi sync:
  - Best-effort non-strict sync via `StaffService.syncStrapiRoleBestEffort` whenever either `previousRole` or `nextRole` is `ADMIN` or `OPERATOR`, or status changes for an `ADMIN`/`OPERATOR`. Widens `cms/src/api/staff-sync/controllers/staff-sync.ts` role type to accept `'CUSTOMER'` so demoted admins/operators are deactivated (`isActive: false, blocked: true`).
- Compatibility:
  - `/api/v1/admin/staff` (`StaffService`) remains intact with its `STAFF_*` error codes and also writes to `UserRoleHistory` on role changes.
  - `frontend/src/features/admin-staff/api.ts` (`listAdminUsers`) supports `{ items }` from the upgraded `GET /api/v1/admin/users` response so `UserResetLinkPanel` on `/admin/staff` keeps working seamlessly.

## Frontend Architecture
- Feature package `frontend/src/features/admin-users/` owns `types.ts`, `api.ts` (`server-only`), `actions.ts` (`use server`), and `index.ts` public barrel, obeying `check:architecture` boundaries.
- Routes `frontend/src/app/admin/users/page.tsx` and `frontend/src/app/admin/users/[id]/page.tsx` use Astryx components, `AdminPage`/`AdminHeader`/`AdminSection`, `AdminSubmitButton`, `StatusBadge`, `MetadataList`, `Alert`, `EmptyState`, and responsive table/card CSS at 360/390/768/1280.
- `AdminNavigation`, `AdminBreadcrumbs`, and `/admin` dashboard link to `/admin/users` only when `STAFF_MANAGEMENT` is present.

## Verification Strategy
- Backend unit specs (`admin-users.service.spec.ts`, `admin-users.controller.spec.ts`, `staff.service.spec.ts`, `identity-migration.spec.ts`) and Nest HTTP contract E2E (`admin-users.e2e-spec.ts`, `staff.e2e-spec.ts`).
- Frontend unit/component tests (`admin-users/api.test.ts`, `admin-users/actions.test.ts`, `admin-users-pages.test.tsx`, `admin-staff/api.test.ts`) with `jest-axe`.
- Playwright E2E (`e2e/admin-users.spec.ts`, `e2e/admin-staff.spec.ts`, `e2e/admin-shell.spec.ts`) across 360/390/768/1280 in light and dark themes.
