## Context

GitHub Issue #30 covers three cohesive UI/UX improvements grounded in `docs/previews/auth-visual-hybrid.html` (Hybrid #4) and `docs/previews/ui-fixes-prototypes.html` (Tab 6):
1. Authentication screens (`/auth/login`, `/auth/otp`, `/auth/register`, `/auth/forgot-password`, plus shared shell on `/auth/reset-password` and `/auth/complete-profile`).
2. Customer Dashboard (`/account`) quick-start banner line-wrapping and real owner-scoped inquiry status counters.
3. Admin Dashboard (`/admin`) desktop double vertical scrollbar removal and real inquiry inbox summary badges.

All UI must adhere to `AGENTS.md` (Persian RTL, mobile-first across `360`, `390`, `768`, `1280`, Astryx `@astryxdesign/core` public exports, `tokens.css` variables, no `@stylexjs/` or `.x...` selectors, `noindex`/`no-store` on private/auth routes, no fabricated data).

## Goals / Non-Goals

**Goals:**
- Faithful Hybrid #4 visual implementation in Light and Dark themes without `data-toranj-surface="inverse"` on `AuthShowcase`.
- Lightweight zero-dependency Canvas 3D Fibonacci dot sphere (`N = 155`) and 3D tilt frosted glass workflow card with strict `prefers-reduced-motion: reduce` compliance (single static frame, no `requestAnimationFrame` loop, no tilt/pulse).
- Clean mobile (`360px`/`390px`) single-screen fit for auth forms (`~156px` showcase header, hidden frosted card, corner dot sphere).
- Safe server-side authenticated redirect on auth entry routes and `/auth/otp` route support.
- `>= 36px` touch targets on all auth inline links and `>= 44px` on buttons/inputs.
- Zero orphan wrapping on `/account` «شروع سریع» banner and real owner-scoped `GET /api/v1/inquiries/summary` counters.
- Single viewport vertical scrollbar on desktop `/admin` (`1280x800`) and real `getAdminInquirySummary()` badges on «کارتابل استعلام‌ها».

**Non-Goals:**
- Adding external 3D/WebGL dependencies.
- Modifying `OtpLoginForm`'s accessible single 6-digit `<Input name="otp">` contract.
- Fabricating fallback `0` or mock counters when backend summary endpoints fail.
- Touching pre-existing dirty/untracked files outside Milestone 3.

## Decisions

1. **Client boundary split (`AuthShowcase.tsx` + `AuthShowcaseVisual.tsx`)**:
   - `AuthFrame.tsx` and `AuthShowcase.tsx` remain Server Components composing Astryx primitives (`Card`, `VStack`, `HStack`, `Heading`, `Text`, `Link`) and semantic HTML (`<main>`, `<section>`, `<aside>`).
   - Interactive pointer tracking, Canvas 3D dot sphere projection, `MutationObserver` on `html[data-theme]`, `matchMedia('(prefers-reduced-motion: reduce)')`, and `toranj-auth-pulse` event listening live in `"use client"` `AuthShowcaseVisual.tsx`.
   - *Alternative considered*: Making `AuthShowcase` a client component. Keeping `AuthShowcase` server-rendered avoids client-serializing static links/headings and keeps mode copy server-driven.

2. **Theme-aware showcase tokens without `data-toranj-surface="inverse"`**:
   - Removing `data-toranj-surface="inverse"` lets Astryx `<Text>`, `<Heading>`, and `<Link>` inside `.showcase` inherit CSS variables scoped in `Auth.module.css` (`:global(:root[data-theme="dark"])` and default Light mode) backed by `tokens.css` colors (`--color-brand-action`, `--color-brand-industrial`, `--color-hero-ink`, `--color-brand-primary`).
   - Canvas dot colors are read from computed CSS custom properties (`--auth-dot-front-rgb`, `--auth-dot-back-rgb`) and redrawn immediately on `data-theme` changes.

3. **Authenticated-user redirect (`session-redirect.ts`)**:
   - `redirectIfAuthenticated(next?: string)` checks `cookies().get("toranj_session")?.value` first to avoid unnecessary backend calls for anonymous visitors.
   - When the cookie is present, it calls `getAccountAccess()` (`no-store`) inside `try/catch` (failing open if unauthenticated, offline, or outside Next.js request scope such as Vitest unit tests).
   - Pure URL validation (`safeCustomerNext`, `loginDestination`) is shared cleanly via `auth-routing.ts` (since `"use server"` `actions.ts` may only export async functions).

4. **Customer Inquiry Summary (`GET /api/v1/inquiries/summary`)**:
   - Added as a dedicated owner-scoped endpoint in `InquiryController` (placed BEFORE `@Get(':id')` so NestJS route matching does not capture `summary` as `:id`).
   - Computes `{ total, open, quoted }` in a single `Promise.all` of 3 `prisma.inquiry.count` queries scoped by `ownerId`, where `open` filters `status: { in: ['SUBMITTED', 'UNDER_REVIEW', 'NEED_MORE_INFO', 'QUOTED', 'ACCEPTED', 'IN_PROGRESS'] }` and `quoted` filters `status: 'QUOTED'`.
   - BFF `getCustomerInquirySummary()` uses `cache: "no-store"` and strict runtime type validation; `/account` awaits it with `.catch(() => null)` and renders the summary strip ONLY when `summary !== null`.
   - *Alternative considered*: Reusing `GET /api/v1/inquiries` client-side. Rejected because `pageSize <= 50` truncates larger accounts and requires N+1 requests per status.

5. **Eliminating `/admin` double vertical scrollbar**:
   - `globals.css` switches `html, body` from `overflow-x: hidden` to `overflow-x: clip` so `body` does not become an independent `overflow-y: auto` scroll container alongside `html`.
   - `AdminPortalShell.module.css` switches `.workspace` from `overflow: hidden` to `overflow-x: clip` and compacts desktop `.sidebar` spacing (`padding: .95rem 1.1rem; gap: .75rem;`, `.navigation { gap: .18rem; }`, `.navigation a { min-height: 2.35rem; padding: .35rem .55rem; }`, `.sidebarFooter { gap: .55rem; }`) inside `@media (min-width: 64.0625rem)` (preserving `min-height: 2.75rem` on mobile drawer) so 12 nav links fit comfortably inside `800px` height (`scrollHeight <= clientHeight`) while keeping `overflow-y: auto` for `< 750px` viewports.

## Risks / Trade-offs

- **`overflow-x: clip` in `globals.css` affects all pages** → Verify via full Playwright E2E suite (`public-content*`, `account-presentation`, `admin-shell`, `auth-presentation`) that `horizontalOverflow` remains empty across all routes and viewports.
- **Pre-existing dirty `auth-login-*.png` snapshots in `astryx-baseline-visual.spec.ts-snapshots/`** → Do not delete or corrupt unrelated snapshots (`public-home-*.png`); run `astryx-baseline-visual.spec.ts` to inspect behavior and document explicitly in handoff.
- **Vitest `jsdom` Canvas 2D context** → Guard `canvas.getContext("2d")` cleanly for `jsdom` environments and mock/spy context in unit tests for `AuthShowcaseVisual`.

## Migration / Rollback

- Additive backend endpoint `GET /api/v1/inquiries/summary` requires zero Prisma schema migration.
- All frontend/backend changes are self-contained and cleanly reversible by reverting the M3 commit.
