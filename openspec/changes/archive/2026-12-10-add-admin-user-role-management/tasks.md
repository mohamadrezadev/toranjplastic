# Tasks: add-admin-user-role-management

## 1. Schema & Migration
- [x] 1.1 Add `UserRoleHistory` model and `User` relations in `backend/prisma/schema.prisma`.
- [x] 1.2 Add additive migration `backend/prisma/migrations/20261210120000_user_role_history/migration.sql` and run `pnpm --filter backend db:generate`.
- [x] 1.3 Add migration safety assertions in `backend/src/identity/identity-migration.spec.ts`.

## 2. Backend User & Role Management
- [x] 2.1 Add `backend/src/identity/dto/admin-users.dto.ts` with strict validation for list filters, role mutations (`CUSTOMER`, `ADMIN`, `SALES`, `OPERATOR`), status mutations, and `expectedVersion`.
- [x] 2.2 Implement `backend/src/identity/admin-users.service.ts` with search/filter/paging, detail + role history, self-change guard, last-admin protection, optimistic concurrency, atomic session revocation, `UserRoleHistory` creation, metadata-only audit logging, and best-effort Strapi deactivation.
- [x] 2.3 Update `backend/src/identity/staff.service.ts` to record `UserRoleHistory` on staff role changes and expose best-effort Strapi sync helper; widen `cms/src/api/staff-sync/controllers/staff-sync.ts` role type to accept `CUSTOMER`.
- [x] 2.4 Update `backend/src/identity/admin-users.controller.ts` and `backend/src/identity/identity.module.ts` with `CapabilityGuard`, `CsrfGuard`, and `Cache-Control: no-store`.
- [x] 2.5 Add and update backend unit and HTTP E2E tests (`admin-users.service.spec.ts`, `admin-users.controller.spec.ts`, `staff.service.spec.ts`, `staff.e2e-spec.ts`, `admin-users.e2e-spec.ts`) and run `pnpm --filter backend test` and `pnpm --filter backend test:e2e`.

## 3. Frontend Feature & Admin Pages
- [x] 3.1 Update `frontend/src/features/admin-staff/api.ts` (`listAdminUsers`) to support paginated `{ items }` response cleanly.
- [x] 3.2 Create `frontend/src/features/admin-users/` (`types.ts`, `api.ts`, `actions.ts`, `index.ts`) and tests (`api.test.ts`, `actions.test.ts`).
- [x] 3.3 Update `AdminNavigation.tsx`, `AdminBreadcrumbs.tsx`, and `frontend/src/app/admin/page.tsx` with capability-gated `/admin/users` links.
- [x] 3.4 Implement `frontend/src/app/admin/users/page.tsx`, `[id]/page.tsx`, `loading.tsx`, and `Users.module.css` with search, filters, role assignment/revocation, status management, role history, conflict recovery, and RTL responsive layout.
- [x] 3.5 Add component/axe tests in `frontend/src/app/admin/users/admin-users-pages.test.tsx` and run `pnpm --filter frontend test`, `lint`, `typecheck`, `pnpm check:architecture`, and `build`.

## 4. Playwright End-to-End Verification
- [x] 4.1 Extend `frontend/e2e/mock-content-server.mjs` with stateful `/api/v1/admin/users*` endpoints and session revocation support.
- [x] 4.2 Update `frontend/e2e/admin-shell.spec.ts` and add `frontend/e2e/admin-users.spec.ts` covering promotion, revocation, session invalidation, forbidden roles, conflicts, and responsive light/dark layout across 360/390/768/1280.
- [x] 4.3 Run `pnpm --filter frontend test:e2e -- e2e/admin-users.spec.ts e2e/admin-staff.spec.ts e2e/admin-shell.spec.ts` and `openspec validate add-admin-user-role-management`.
