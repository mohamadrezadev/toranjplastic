# Proposal: Fix Responsive Mobile & RTL Polish Across Public, Customer, and Admin Surfaces

## Why

A full 32-page live responsive QA audit of `https://toranjplastic.ir` across the four required viewport widths (`360`, `390`, `768`, and `1280` px) found concrete mobile and RTL polish defects:
- On `360px` screens in the Customer Portal (`/account*`, `/inquiry*`), the admin button (`ورود به پنل مدیریت`) overlaps the `Toranj` brand wordmark in the sticky mobile top bar.
- On `360px` and `390px` screens in the Customer Portal mobile bottom navigation bar, Persian tab labels (`درخواست جدید`, `درخواست‌ها`) clip horizontally.
- On `360px` and `390px` screens in Admin Content list screens (`/admin/products`, `/admin/services`, `/admin/materials`, `/admin/categories`, `/admin/pages`), the horizontal table wrapper produces hard mid-word cell clipping and an unwanted nested vertical scrollbar.
- On mobile/tablet (`360`, `390`, `768`), the public navigation drawer lacks a direct `/search` link that desktop users have in the top bar.
- In the public image carousels (`DetailHeroMedia`, `InteractiveGallery`), Unicode chevron glyphs (`›`/`‹`) mirror inward under `dir="rtl"`.
- On mobile (`360`, `390`), `.detailMedia` forces `min-height: 19rem`, creating excessive empty gray bands above and below landscape article hero images.

## What Changes

- Update `customer-portal-experience`: stack/reflow the sticky mobile header actions cleanly without overlapping the brand logo at `360px`, and allow mobile bottom navigation labels to fit without clipping at `360px` and `390px`.
- Update `admin-content-console`: remove nested vertical scrolling on `.tableWrap` and add clean cell ellipsis / `max-content` table width so mobile horizontal scrolling is smooth and readable.
- Update `responsive-public-shell`: add a `/search` link inside `MobileNavigation` so mobile and tablet users have parity with the desktop header.
- Update `public-visual-experience`: replace Bidi-mirrored chevron text characters in `DetailHeroMedia` and `InteractiveGallery` with explicit outward-pointing SVG icons, and remove the rigid `min-height: 19rem` on `.detailMedia` at mobile widths.

## Non-Goals

- No backend API, Prisma schema, or authorization/role changes.
- No ecommerce features (cart, online payment, live inventory, or automated pricing).
- No new CMS content types or unverified product/technical claims.

## Affected Capabilities

- `customer-portal-experience`
- `admin-content-console`
- `responsive-public-shell`
- `public-visual-experience`
