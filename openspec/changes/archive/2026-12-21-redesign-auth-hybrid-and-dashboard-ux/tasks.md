## 1. OpenSpec & Architecture Verification

- [x] 1.1 Create proposal, design, delta specs, and tasks for `redesign-auth-hybrid-and-dashboard-ux`
- [x] 1.2 Run `openspec validate redesign-auth-hybrid-and-dashboard-ux --strict` and confirm exit code 0

## 2. Part A — Auth Pages Hybrid #4 Redesign & Auth UX

- [x] 2.1 Extract pure URL helpers (`safeCustomerNext`, `loginDestination`) to `frontend/src/app/auth/auth-routing.ts` and add `redirectIfAuthenticated` in `frontend/src/app/auth/session-redirect.ts`
- [x] 2.2 Implement `frontend/src/app/auth/AuthShowcaseVisual.tsx` (`"use client"`) with Blueprint grid, spotlight halo, 155-point Canvas 3D Fibonacci dot sphere (desktop center + mobile corner `mobFade = 0.48`), 3D tilt frosted glass workflow card, `toranj-auth-pulse` listener, `MutationObserver` theme sync, and strict `prefers-reduced-motion: reduce`
- [x] 2.3 Update `AuthFrame.tsx`, `AuthShowcase.tsx`, and `Auth.module.css` (`{children}` before `<AuthShowcase />` on desktop `0.9fr / 1.1fr`, mobile `<= 48rem` compact `~156px` header with `order: 1` showcase / `order: 2` form and hidden `.cardWrap`, Light + Dark `tokens.css` variables without `data-toranj-surface="inverse"`, no location badge, mode-specific copy, `.formLinks .formLink` / `.backLink` / `.brand` `>= 36px` touch targets)
- [x] 2.4 Wire `mode` prop, `redirectIfAuthenticated`, `.formLinks`, and submit pulse triggers across `login/page.tsx`, `LoginForm.tsx`, `OtpLoginForm.tsx`, `register/page.tsx`, `forgot-password/page.tsx`, `reset-password/page.tsx`, `complete-profile/page.tsx`, `CompleteProfileForm.tsx`, and create `frontend/src/app/auth/otp/page.tsx`

## 3. Part B — Customer Dashboard (`/account`)

- [x] 3.1 Add owner-scoped `GET /api/v1/inquiries/summary` (`{ total, open, quoted }`, `no-store`) in `backend/src/inquiries/` (`inquiry.types.ts`, `inquiry.repository.ts`, `prisma-inquiry.repository.ts`, `inquiry.service.ts`, `inquiry.controller.ts` before `@Get(':id')`) and add backend unit tests
- [x] 3.2 Add `getCustomerInquirySummary()` in `frontend/src/lib/inquiries.ts` and `/api/v1/inquiries/summary` fixture in `frontend/e2e/mock-content-server.mjs`
- [x] 3.3 Update `frontend/src/app/account/page.tsx` and `frontend/src/components/account/PortalPage.module.css` to fix «شروع سریع» orphan wrap (`text-wrap: pretty`, aligned copy, refined `.hero` padding/gap) and render real summary strip when `summary !== null`

## 4. Part C — Admin Dashboard (`/admin`)

- [x] 4.1 Update `frontend/src/app/globals.css` (`overflow-x: clip` on `html, body`) and `frontend/src/components/admin/AdminPortalShell.module.css` (`overflow-x: clip` on `.workspace`, compact desktop `.sidebar` spacing so 12 nav items fit within `800px` height without scrollbar while preserving `overflow-y: auto` fallback)
- [x] 4.2 Update `frontend/src/app/admin/page.tsx` and `frontend/src/app/admin/Admin.module.css` to fetch `getAdminInquirySummary()` when `INQUIRY_OPERATIONS` is present and render real badges (`کل درخواست`, `بدون مسئول`, `ثبت‌شده`) on «کارتابل استعلام‌ها», omitting cleanly on `null` or missing capability

## 5. Verification & Tests

- [x] 5.1 Add/update Vitest + `jest-axe` tests (`AuthShowcaseVisual.test.tsx`, `session-redirect.test.ts`, `auth-pages.test.tsx`, `account-pages.test.tsx`, `admin-page.test.tsx`, and `backend` inquiry summary tests)
- [x] 5.2 Add/update Playwright E2E specs (`auth-presentation.spec.ts`, `account-presentation.spec.ts`, `admin-shell.spec.ts`, `mock-content-server.mjs`) covering `360`, `390`, `768`, `1280` (+ `1100x800`), Light & Dark, `prefers-reduced-motion`, touch targets `>= 36px`, authenticated redirect, `/account` banner & summary, `/admin` no double scrollbar & summary badges
- [x] 5.3 Run `openspec validate redesign-auth-hybrid-and-dashboard-ux --strict`, `pnpm check:architecture`, `pnpm lint`, `pnpm typecheck`, `pnpm -r --workspace-concurrency=1 test`, `pnpm build`, and `pnpm test:e2e:frontend` and confirm all pass
