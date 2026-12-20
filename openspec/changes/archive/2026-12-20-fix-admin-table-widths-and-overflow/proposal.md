## Why

Live verification of the admin panel at `1056px` and `1280px` desktop widths in GitHub Issue #31 uncovered two systemic table layout defects across all 11 admin table screens:
1. **Forced equal-width columns on 4 standalone tables** (`/admin/inquiries` `118px × 6` with `130px` rows, `/admin/users` `101px × 7`, `/admin/staff` `118px × 6`, `/admin/notifications` `98px × 7`): rendering `@astryxdesign/core/Table` in children mode (`table-layout: auto`) without explicit column proportions causes Astryx's cell `max-width: 0` rule to divide available container width equally, crushing text-heavy columns (`درخواست`, `مشتری`, `شرکت / ایمیل`, `قالب`) and stretching row heights.
2. **Desktop horizontal overflow inside containers on CMS/Media `AdminListPage` tables** (`/admin/materials` `+137px`, `/admin/products` `+94px`, `/admin/media` `+70px`, `/admin/services` `+44px`, `/admin/categories` `+42px`, plus at-risk `/admin/articles` and `/admin/pages` with longer content): `AdminContent.module.css` sets `width: max-content; min-width: 100%;` and `white-space: nowrap; max-width: 18rem;` on `.tableWrap`, causing tables to exceed the `~721px` inner card width at `1056px` desktop viewport instead of fitting `100%` with clean ellipsis truncation.

Fixing both root causes aligns all admin tables with the approved prototype in `docs/previews/ui-fixes-prototypes.html` (Tab 4 `جدول ادمین`) and restores clean RTL presentation in Light and Dark themes across `360`, `390`, `768`, `1056`, and `1280` pixel viewports without changing backend APIs or security boundaries.

## What Changes

- **Shared `AdminListPage` & `AdminContentRow` (`frontend/src/components/admin/AdminContent.tsx`, `AdminContent.module.css`, and all 7 CMS/Media routes)**:
  - Add optional `columnWidths?: readonly string[]` prop on `AdminListPage` rendering semantic `<colgroup>`/`<col>` widths and pass tuned proportional column ratios on `/admin/materials`, `/admin/products`, `/admin/media`, `/admin/services`, `/admin/categories`, `/admin/articles`, and `/admin/pages`.
  - Replace desktop `width: max-content` in `.tableWrap table` with `width: 100%; min-width: 0; table-layout: fixed;` and override cell `max-width: none; min-width: 0;` with clean `text-overflow: ellipsis` truncation on `.rowLink`, `.slugData`, and media alt text so desktop containers at `1056px` and `1280px` have zero horizontal overflow.
  - Use `DirectionalData` for LTR `slug` values in `AdminContentRow` and preserve contained horizontal touch scrolling (`overflow-x: auto; overflow-y: hidden`) inside `.tableWrap` on narrow viewports (`<= 48rem`) without nested vertical scrollbars or document-level overflow.
- **4 Standalone Admin Tables (`/admin/inquiries`, `/admin/users`, `/admin/staff`, `/admin/notifications`)**:
  - Apply semantic `<colgroup>` proportional widths (`28% / 20% / 11% / 17% / 13% / 11%` on inquiries matching Tab 4 prototype; tuned 7-col and 6-col proportions on users, staff, and notifications), `table-layout: fixed; width: 100%;`, and cell `max-width: none; min-width: 0;` overrides via each route's CSS module (zero `.x...` StyleX selectors, zero `@stylexjs/` imports).
  - Tune row density/spacing (e.g. `density="compact"` on `/admin/inquiries`) so row heights stay compact (`~58px` target on inquiries) and use `DirectionalData` for LTR fields (`trackingCode`, `mobile`, `email` when shown without company name, `recipientMasked`, `provider`).
- **Tests & E2E Coverage**:
  - Update unit tests (`admin-content.test.tsx`, `admin-inquiry-pages.test.tsx`, `admin-users-pages.test.tsx`, `admin-notifications-pages.test.tsx`) and add staff page unit coverage for proportional widths and `DirectionalData`.
  - Fix the two pre-existing E2E assertion defects (`admin-content-presentation.spec.ts:46` strict-mode link selector and `admin-media-presentation.spec.ts:40` `title` vs badge text) and extend `mock-content-server.mjs` plus Playwright E2E checks across `360`, `390`, `768`, `1056`, and `1280` viewports in Light and Dark themes.
- **Explicit Non-Goals (v1 Product Constraints)**:
  - Does NOT introduce shopping carts, online checkout/payment, live inventory, automatic pricing, or unverified commercial claims.
  - Does NOT modify backend NestJS endpoints, Prisma schema, RBAC rules, or unrelated `cms-media-management` image-loading specs.

## Capabilities

### New Capabilities

### Modified Capabilities
- `admin-console-experience`: Require proportional non-equal column sizing and zero desktop container horizontal overflow (`1056px` and `1280px`) alongside overflow-free mobile views (`360`, `390`, `768`) in Light and Dark RTL themes.
- `admin-content-console`: Extend list table rules to explicitly cover `/admin/media` and `/admin/articles` alongside `products`, `services`, `materials`, `categories`, and `pages`, requiring proportional widths with zero `.tableWrap` desktop overflow at `1056px`/`1280px` and contained `.tableWrap` scroll on mobile with clean ellipsis truncation and `DirectionalData` slugs.
- `admin-inquiry-operations`: Require proportional non-equal desktop column widths on `/admin/inquiries` (wider request and customer columns, compact metadata columns, `DirectionalData` for tracking code and mobile) with zero overflow at `768px`, `1056px`, and `1280px`.
- `user-role-management`: Require proportional non-equal 7-column desktop widths on `/admin/users` (`1056px` and `1280px`) with `DirectionalData` for LTR mobile/email and mobile card fallback at `<= 48rem`.
- `staff-access-management`: Require proportional non-equal 6-column desktop widths on `/admin/staff` (`1056px` and `1280px`) with `DirectionalData` for LTR mobile and mobile card fallback at `<= 48rem`.
- `inquiry-notifications`: Add a testable requirement for the `/admin/notifications` 7-column SMS delivery history table ensuring proportional column widths, `DirectionalData` for masked recipient and provider, zero desktop container overflow (`1056px` and `1280px`), and mobile card fallback below `48rem`.

## Impact

- **Frontend components & routes**: `frontend/src/components/admin/AdminContent.tsx`, `AdminContent.module.css`, `frontend/src/app/admin/{materials,products,media,services,categories,articles,pages}/page.tsx`, `frontend/src/app/admin/inquiries/{page.tsx,Inquiry.module.css}`, `frontend/src/app/admin/users/{page.tsx,Users.module.css}`, `frontend/src/app/admin/staff/{page.tsx,Staff.module.css}`, `frontend/src/app/admin/notifications/{page.tsx,Notifications.module.css}`.
- **Tests & E2E fixtures**: Admin Vitest specs, `frontend/e2e/mock-content-server.mjs`, `frontend/e2e/admin-content-presentation.spec.ts`, `frontend/e2e/admin-media-presentation.spec.ts`, and admin table geometry/overflow E2E assertions across `360`, `390`, `768`, `1056`, and `1280`.
- **Backend / Database**: None; purely frontend presentation, CSS layout, and test coverage.
