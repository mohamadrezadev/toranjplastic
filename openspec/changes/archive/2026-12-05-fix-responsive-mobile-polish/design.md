# Design: Responsive Mobile & RTL Polish

## Architecture & Boundaries

All changes are confined to presentation components and CSS Modules inside `frontend/src/components/`. No backend endpoints, auth rules, server-action contracts, or Astryx internal imports are modified.

## Component Decisions

1. **Customer Portal Shell (`CustomerPortalShell.module.css`)**
   - Under `@media (max-width: 35rem)`, change `.sidebar` to a clean single-column stacked top bar (`grid-template-columns: minmax(0, 1fr)`), placing `.sidebarTop` (brand + compact account name) on row 1 and `.sidebarFooter` (`ورود به پنل مدیریت` + `خروج امن`) on row 2 aligned at inline-end with compact spacing. This guarantees zero collision with the `Toranj` wordmark at `360px` (and down to `320px`).
   - In `.navigation` (fixed bottom bar), allow `white-space: normal`, tighten `font-size: .64rem`, `line-height: 1.25`, and remove `overflow: hidden` / `text-overflow: ellipsis` on `.navigation a > span` so all four Persian labels (`نمای کلی`, `درخواست‌ها`, `درخواست جدید`, `پروفایل`) render completely unclipped at `360px` and `390px`.

2. **Admin Content Table Wrapper (`AdminContent.module.css`)**
   - Keep `.tableWrap` horizontally scrollable (`overflow-x: auto; overflow-y: hidden;`), set `.tableWrap table { width: max-content; min-width: 100%; }`, and cap cell text cleanly (`max-width: 18rem; overflow: hidden; text-overflow: ellipsis;`) so rows never hard-clip mid-character without ellipsis and never introduce a nested vertical scrollbar.

3. **Mobile Public Navigation (`MobileNavigation.tsx`)**
   - Add an `ActionLink` to `/search` (`جست‌وجو`) inside the mobile drawer action stack alongside `/inquiry` and `/account`.

4. **RTL Carousel Icons & Mobile Article Hero (`DetailHeroMedia.tsx`, `InteractiveGallery.tsx`, `Content.module.css`)**
   - Render explicit inline `<svg>` chevrons (`ChevronRight` on the inline-start/right prev button, `ChevronLeft` on the inline-end/left next button) with `aria-hidden="true"` so Unicode Bidi never flips arrows inward in `dir="rtl"`.
   - Under `@media (max-width: 38rem)`, change `.detailMedia` from `min-height: 19rem` to `min-height: 0` so landscape article hero images hug their natural height without empty vertical bands.

## Test & Verification Strategy

- Run unit/a11y tests (`customer-portal.test.tsx`, `admin-content.test.tsx`, `navigation.test.tsx`, `ContentPage.test.tsx`).
- Run `pnpm --filter frontend typecheck`, `pnpm --filter frontend lint`, and `pnpm check:architecture`.
- Rollback is a single clean `git revert` of the frontend presentation commit with zero database or API impact.
