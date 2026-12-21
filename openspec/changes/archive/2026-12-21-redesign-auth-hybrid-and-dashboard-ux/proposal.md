## Why

Live inspection of `/auth/*`, `/account`, and `/admin` (GitHub Issue #30) identified visual, accessibility, and layout friction: the auth showcase forces an always-dark inverse panel even in Light mode, places the visual panel before the form in RTL, lacks the approved Hybrid #4 Blueprint/3D-sphere/3D-tilt-card experience and `/auth/otp` route, leaves inline auth links below `36px` touch height, does not redirect already-authenticated visitors from auth entry pages, wraps a single orphan word «هستید.» on the `/account` quick-start banner around `1100px`, lacks real customer inquiry status summary counters on `/account`, and triggers a double vertical scrollbar on desktop `/admin` while omitting real summary badges on «کارتابل استعلام‌ها».

## What Changes

- **Auth Hybrid #4 Redesign (`frontend/src/app/auth/**`)**:
  - Reorder `AuthFrame` so the form panel (`0.9fr` on desktop inline-start/right in RTL) precedes `AuthShowcase` (`1.1fr` on desktop inline-end/left in RTL), and stack mobile (`<= 48rem`) with a compact `~156px` top showcase header, hidden frosted glass card, and corner dot sphere (`~0.48` opacity) so the form and primary CTA fit on one phone screen (`360px`/`390px`).
  - Remove `data-toranj-surface="inverse"` from `AuthShowcase` and wire Light + Dark theme variables in `Auth.module.css` from `tokens.css` so both themes achieve crisp contrast.
  - Remove the `کهریزک، تهران · پورتال B2B` location badge, preserve `a[href="/"]`, and show mode-specific Persian copy (`login`, `otp`, `register`, `forgot`, plus clean defaults for `reset` and `profile`).
  - Add client component `AuthShowcaseVisual` rendering the Blueprint grid background, pointer spotlight halo, lightweight Canvas 3D Fibonacci dot sphere (`N = 155`, pointer reaction, submit/click pulse via `toranj-auth-pulse`), and 3D tilt frosted glass portal-flow card (`ثبت استعلام مشتری ← بررسی فنی و قیمت‌گذاری ← دریافت پیش‌فاکتور PDF اختصاصی`), strictly honoring `prefers-reduced-motion: reduce` (1 static frame, zero `requestAnimationFrame` loop, zero tilt/pulse).
  - Add `/auth/otp` route redirecting with preserved query parameters (`next`, `sent`, `mobile`, `error`) to `/auth/login?mode=otp`.
  - Add `session-redirect.ts` (`redirectIfAuthenticated`) on `/auth/login`, `/auth/otp`, `/auth/register`, and `/auth/forgot-password` for uncached (`no-store`) role-aware redirects when an active `toranj_session` exists.
  - Raise all auth navigation/recovery links (`.formLinks .formLink`, `.backLink`, `.brand`) to minimum `36px` (`2.25rem`) touch height.
- **Customer Dashboard `/account` (`backend/src/inquiries/**`, `frontend/src/lib/inquiries.ts`, `frontend/src/app/account/**`, `frontend/src/components/account/**`)**:
  - Align «شروع سریع» banner copy with `docs/previews/ui-fixes-prototypes.html` Tab 6, add `text-wrap: pretty`, and refine `.hero` padding/gap so no single-word orphan wrap occurs at `360`, `390`, `768`, `1100`, or `1280` pixels.
  - Add owner-scoped `GET /api/v1/inquiries/summary` returning `{ total, open, quoted }` with `Cache-Control: no-store`, BFF `getCustomerInquirySummary()`, and render the summary strip on `/account` only when real data loads (omitting cleanly on error without fabricated `0` defaults).
- **Admin Dashboard `/admin` (`frontend/src/app/globals.css`, `frontend/src/components/admin/AdminPortalShell.module.css`, `frontend/src/app/admin/**`)**:
  - Replace `overflow-x: hidden` on `html, body` with `overflow-x: clip`, change `.workspace` to `overflow-x: clip`, and compact desktop `.sidebar` vertical spacing so all 12 navigation links fit within `800px` desktop viewport height (`scrollHeight <= clientHeight`) with zero double vertical scrollbar, keeping `overflow-y: auto` for ultra-short viewports.
  - Fetch `getAdminInquirySummary()` on `/admin` when `INQUIRY_OPERATIONS` is granted and render real localized summary badges (`کل درخواست`, `بدون مسئول`, `ثبت‌شده`) on «کارتابل استعلام‌ها», omitting them cleanly if unauthorized or unavailable.

### Explicit Non-Goals
- No cart, checkout, online payment, live inventory, or automatic injection pricing (PRD v1 non-store rule).
- No fabricated metrics or fallback `0` counts when summary APIs fail or are unauthorized.
- No heavy external 3D libraries (`three`, etc.); Canvas 3D dot sphere is pure lightweight 2D Canvas projection.

## Capabilities

### New Capabilities
- None.

### Modified Capabilities
- `auth-visual-experience`: Adopt Hybrid #4 Blueprint/Canvas 3D sphere/3D tilt frosted glass showcase, Light+Dark `tokens.css` theming, strict `prefers-reduced-motion`, mobile `156px` compact header, `>= 36px` auth link touch targets, and removal of the location badge.
- `session-authentication`: Add uncached server-side redirect (`redirectIfAuthenticated`) for already-authenticated visitors landing on auth entry routes (`/auth/login`, `/auth/otp`, `/auth/register`, `/auth/forgot-password`).
- `otp-login`: Support direct `/auth/otp` route compatibility forwarding query parameters (`next`, `sent`, `mobile`, `error`) to `/auth/login?mode=otp`.
- `customer-portal-experience`: Fix «شروع سریع» banner orphan word wrap and render real owner-scoped inquiry status summary counters on `/account` when available.
- `customer-inquiries`: Add owner-scoped `GET /api/v1/inquiries/summary` endpoint returning `{ total, open, quoted }` with `no-store` caching.
- `admin-console-experience`: Eliminate desktop double vertical scrollbar (`overflow-x: clip` + compact desktop `.sidebar`) and display real `getAdminInquirySummary()` badges on `/admin` «کارتابل استعلام‌ها» when `INQUIRY_OPERATIONS` is present.

## Impact

- **Frontend**: `src/app/auth/*`, `src/app/globals.css`, `src/app/account/page.tsx`, `src/components/account/PortalPage.module.css`, `src/lib/inquiries.ts`, `src/components/admin/AdminPortalShell.module.css`, `src/app/admin/page.tsx`, `src/app/admin/Admin.module.css`, unit/axe tests, and Playwright E2E specs + `e2e/mock-content-server.mjs`.
- **Backend**: `src/inquiries/inquiry.controller.ts`, `inquiry.service.ts`, `inquiry.repository.ts`, `prisma-inquiry.repository.ts`, `inquiry.types.ts`, and unit specs.
- **OpenSpec**: 6 delta specs under `openspec/changes/redesign-auth-hybrid-and-dashboard-ux/specs/`.
