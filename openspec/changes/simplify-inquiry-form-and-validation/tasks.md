# Tasks: simplify-inquiry-form-and-validation

## 1. Schema & Migration
- [x] 1.1 Add `trackingCode`, `idempotencyKey`, and `categoryId` to `Inquiry` (and `inquiries` relation on `Category`) in `backend/prisma/schema.prisma`.
- [x] 1.2 Create additive migration `backend/prisma/migrations/20261210150000_inquiry_tracking_idempotency_category/migration.sql` and run `pnpm --filter backend db:generate`.
- [x] 1.3 Update `backend/src/inquiries/inquiry-migration.spec.ts` with assertions for the new additive migration.

## 2. Backend Validation, Anti-Spam & Admin Filtering
- [x] 2.1 Update inquiry DTOs, types, and repository interfaces (`inquiry.dto.ts`, `inquiry.types.ts`, `inquiry.repository.ts`, `admin-inquiry.dto.ts`).
- [x] 2.2 Implement `trackingCode` generation, `categoryId` linkage, `findByIdempotencyKey`, `findRecentDuplicate`, `recordSuspiciousEvent`, and admin `categoryId`/`trackingCode` filtering in `prisma-inquiry.repository.ts`.
- [x] 2.3 Implement honeypot check, idempotency replay, owner+IP rate limiting, short-window duplicate guard, meaningful text checks, and product-category consistency in `inquiry.service.ts` and `inquiry.controller.ts` + `admin-inquiry.service.ts`.
- [x] 2.4 Update and add backend unit and HTTP E2E tests (`inquiry.service.spec.ts`, `inquiries.e2e-spec.ts`, `admin-inquiries.e2e-spec.ts`) and run `pnpm --filter backend test`, `test:e2e`, `typecheck`, and `build`.

## 3. Auth Redirect Preservation & Simplified Categorized Inquiry UI
- [x] 3.1 Preserve exact `/inquiry/[type]?slug=...&category=...&family=...` `next` paths across `inquiry/layout.tsx`, `require-account.ts`, `LoginPage`, `RegisterPage`, and `registerAction`, and pass `category`/`family` from public catalog pages.
- [x] 3.2 Update `frontend/src/lib/inquiries.ts` and `frontend/src/app/inquiry/actions.ts` for `trackingCode`, `categoryId`, `idempotencyKey`, honeypot, and duplicate/rate-limit error states.
- [x] 3.3 Refactor `frontend/src/app/inquiry/[type]/page.tsx`, `InquiryForm.tsx`, and `Inquiry.module.css` into categorized single-page smart forms with collapsible optional details, pre-selection summary, «اطلاع ندارم» options, and preserved values on failure.
- [x] 3.4 Display `trackingCode` in `/account/inquiries` & `/account/inquiries/[id]`, and add `categoryId` filter + `trackingCode` display in `features/admin-inquiries/*` and `/admin/inquiries/page.tsx`.

## 4. Verification
- [x] 4.1 Update and run frontend unit/component tests (`inquiry-form.test.tsx`, `inquiry-pages.test.tsx`, `auth/actions.test.ts`, `auth-pages.test.tsx`, `admin-inquiry-pages.test.tsx`, `material-pages.test.tsx`), `lint`, `typecheck`, `pnpm check:architecture`, and `build`.
- [x] 4.2 Update `mock-content-server.mjs`, `inquiries.spec.ts`, and `inquiry-presentation.spec.ts`, run Playwright E2E across 360/390/768/1280 in light/dark themes, and run `openspec validate simplify-inquiry-form-and-validation`.
