## Context

Inspection of `@astryxdesign/core` v0.7.13 `Table` (`BaseTable.js`, `TableHeaderCell.js`, `TableCell.js`, `table.stylex.js`) and Toranj's admin shell (`AdminPortalShell.module.css`) explains both defects reported in GitHub Issue #31:
1. All 4 standalone admin tables (`/admin/inquiries`, `/admin/users`, `/admin/staff`, `/admin/notifications`) and the shared `AdminListPage` component render `@astryxdesign/core/Table` in children mode inside Next.js async Server Components (with embedded Server Action `<form>` controls in `media` and `notifications`). Astryx children mode applies `table-layout: auto; width: 100%` on `<table>` and `max-width: 0` on every `<th>` and `<td>`. Without explicit column widths, Chromium computes `0` preferred width for every cell and divides `100%` equally (`118px`, `101px`, `98px`).
2. `AdminContent.module.css` overrides `width` with `table { width: max-content; min-width: 100%; }` and `th, td { white-space: nowrap; max-width: 18rem; }`. Because the admin sidebar (`17rem`) plus `.content` padding leaves only `~721px` inner card width at `1056px` viewport, any 5–6 column CMS/Media table with realistic Persian names, LTR slugs, or alt texts expands beyond `721px` and overflows inside `.tableWrap`.

## Goals / Non-Goals

**Goals:**
- Keep all admin table routes as async Server Components preserving existing Server Action forms, RSC boundaries, `no-store` reads, and `noindex, nofollow` metadata.
- Eliminate forced equal-width columns across `/admin/inquiries`, `/admin/users`, `/admin/staff`, and `/admin/notifications` using proportional column widths matching `docs/previews/ui-fixes-prototypes.html` (Tab 4).
- Eliminate desktop horizontal container overflow (`table.scrollWidth <= container.clientWidth`) at `1056px` and `1280px` across all 7 `AdminListPage` routes (`materials`, `products`, `media`, `services`, `categories`, `articles`, `pages`) and all 4 standalone tables, while preserving safe contained `.tableWrap` horizontal scrolling on narrow mobile screens (`360px`, `390px`) for `AdminListPage` and card views for the 4 standalone tables.
- Isolate LTR values (`slug`, `updatedAt` slash dates, `trackingCode`, `mobile`, `email`, `recipientMasked`, `provider`, unknown `delivery.template` keys, media dimensions) using `DirectionalData` inside RTL tables.
- Comply strictly with `pnpm check:architecture` (public `@astryxdesign/core/*` exports only, Toranj tokens, zero `.x...` selectors, zero `@stylexjs/` imports).

**Non-Goals:**
- Converting Server Component tables into `"use client"` tables just to use Astryx data-driven `renderCell` columns.
- Modifying backend NestJS DTOs, Prisma schema, authorization checks, or unrelated `cms-media-management` specs.

## Decisions

1. **Preserve RSC children-mode `<Table>` + semantic `<colgroup>` + CSS Module `table-layout: fixed`**:
   - *Rationale*: Astryx `Table` data-driven `columns` with `renderCell` functions cannot cross the Next.js Server-Client boundary without wrapping every table in `"use client"` and refactoring Server Action `<form>` bindings (`deleteMediaAction`, `retryDeliveryAction`). Keeping children-mode `<Table>` and rendering `<colgroup>{widths.map((width, i) => <col key={i} style={{ width }} />)}</colgroup>` alongside semantic CSS Module rules (`table-layout: fixed; width: 100%;` and `th, td { max-width: none; min-width: 0; }`) overrides Astryx's cell `max-width: 0` cleanly without touching StyleX `.x...` classes or violating architecture checks.
   - *Alternatives considered*: Inline `style={{ width }}` only on `<TableHeaderCell>` without `table-layout: fixed` (insufficient because Astryx's `max-width: 0` on `<td>` still constrains layout under `table-layout: auto`). Using `<colgroup>` + `table-layout: fixed` + `th, td { max-width: none; min-width: 0; }` guarantees deterministic widths in Chromium across both header and body rows.

2. **Tuned proportional column budgets at `1056px` (`~721px` inner width) and `1280px` (`~931px`)**:
   - **`AdminListPage` 5-col CMS (`materials`, `services`, `categories`)**: `["30%", "25%", "16%", "15%", "14%"]` (`نام`, `اسلاگ`, `وضعیت`, `به‌روزرسانی`, `عملیات`).
   - **`AdminListPage` 5-col editorial (`articles`, `pages`)**: `["32%", "23%", "16%", "15%", "14%"]` (`عنوان`, `اسلاگ`, `وضعیت`, `به‌روزرسانی`, `عملیات`).
   - **`AdminListPage` 6-col `products`**: `["26%", "21%", "9%", "15%", "15%", "14%"]` (`نام`, `اسلاگ`, `ویژه`, `وضعیت`, `به‌روزرسانی`, `عملیات`).
   - **`AdminListPage` 6-col `media`**: `["14%", "24%", "18%", "15%", "11%", "18%"]` (`پیش‌نمایش`, `متن جایگزین`, `وضعیت`, `ابعاد`, `استفاده`, `عملیات`) — ensures `3.5rem` (`56px`) thumbnail + header, `"در حال پردازش"` badge, and `"در حال استفاده"` / `"حذف"` control fit cleanly at `721px`.
   - **`/admin/inquiries` (6 cols, Tab 4 prototype)**: `["28%", "20%", "11%", "17%", "13%", "11%"]` with `density="compact"` so row height stays compact.
   - **`/admin/users` (7 cols)**: `["16%", "15%", "18%", "13%", "10%", "13%", "15%"]` giving `"مدیریت نقش"` (`15%`), `"به‌روزرسانی"` (`13%`), and `"شرکت / ایمیل"` (`18%`) ample room without header clipping or button wrapping.
   - **`/admin/staff` (6 cols)**: `["24%", "18%", "16%", "13%", "14%", "15%"]`.
   - **`/admin/notifications` (7 cols)**: `["23%", "14%", "12%", "10%", "7%", "19%", "15%"]` giving `قالب`+`lastError` (`23%`) and `زمان` date+time (`19%`) room while keeping numeric `تلاش` compact (`7%`).
   - *Astryx `TableScrollWrapper` bleed reset*: All `.tableWrap` and `.desktopTable` containers (`AdminContent.module.css`, `Notifications.module.css`, `Inquiry.module.css`, `Users.module.css`, `Staff.module.css`) reset both `--container-padding-inline-start/end: 0px` and `--container-padding-block-start/end: 0px` so `.astryx-table-scroll-wrapper` does not apply `-12px` block-bleed margins (preventing vertical clipping inside `overflow-y: hidden` on `.tableWrap` and preventing `12px` vertical bleed on `.desktopTable`).
   - *Note on `AdminListPage` mobile scroll (`<= 40rem`)*: At `@media (max-width: 40rem)`, `.tableWrap table` sets `min-width: 44rem` so `360px` and `390px` viewports keep readable column widths scrolling horizontally inside `.tableWrap` (`overflow-x: auto; overflow-y: hidden`) per `admin-content-console/spec.md`, while above `40rem` (`768px`, `1056px`, `1280px`) `width: 100%; min-width: 0;` prevents any desktop container overflow.

3. **Ellipsis truncation & wrapping rules**:
   - In `AdminContent.module.css`, `.tableWrap th, .tableWrap td` keep `white-space: nowrap; overflow: hidden; text-overflow: ellipsis;`, and `.rowLink` + `.slugData` + media alt text span use `display: block; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;` so long strings truncate gracefully instead of pushing cell width outward.
   - In the 4 standalone tables, primary descriptive cells wrap cleanly (`overflow-wrap: anywhere` on links/notes/email) while metadata columns (`trackingCode`, `mobile`, `recipientMasked`, `provider`, dates, badges, action buttons) stay `white-space: nowrap` (or wrapped cleanly inside `DirectionalData`) so rows stay compact.

4. **API/Data Boundaries & Security Controls**:
   - Zero changes to backend API contracts, auth gates (`getAdminAccess` / `hasCapability`), `Cache-Control: no-store`, `robots: noindex, nofollow`, or CSRF/Server Action forms.

5. **Test Strategy**:
   - **Unit tests (Vitest + Testing Library + jest-axe)**: Verify `<colgroup>` column proportions, `DirectionalData` usage, and zero axe violations across `AdminListPage`/`AdminContentRow`, `inquiries`, `users`, `staff`, and `notifications`.
   - **Playwright E2E (`360`, `390`, `768`, `1056`, `1280` in Light & Dark themes)**:
     - Fix `admin-content-presentation.spec.ts:46` (`first()` or explicit row/edit link assertions) and `admin-media-presentation.spec.ts:40` (`getByText("در حال استفاده", { exact: true })` + `title` check).
     - Add realistic long-string fixtures in `mock-content-server.mjs` plus a `/api/v1/admin/notifications` mock route without breaking existing row-count assertions.
     - Assert `table.scrollWidth <= wrap.clientWidth` at `1056px` and `1280px` on all 7 `AdminListPage` routes and all 4 standalone tables, non-equal `<th>` bounding-box widths on the 4 standalone tables, contained `.tableWrap` horizontal scroll without nested vertical scrollbars at `360`/`390`, and zero document overflow across all viewports.

## Risks / Trade-offs

- [Fixed percentage column widths might clip header text if a column is too narrow at `1056px` (`~721px` inner width)] → Validate actual rendered bounding boxes and `scrollWidth <= clientWidth` for every header and cell in Playwright at `1056×800` across all 11 admin routes.
- [`/admin/inquiries` switches from mobile cards to desktop table at `40rem` (`640px`), so `768px` renders the table without sidebar] → Verify `/admin/inquiries` at `768px` (`~704px` inner width) has zero overflow and readable columns.
- [Adding rows to `mock-content-server.mjs` could break tests asserting exact row counts like `admin-media-presentation.spec.ts:38` (`toHaveCount(3)`)] → Keep existing item counts on shared fixtures where tests assert exact counts, and lengthen text fields (`name`, `slug`, `defaultAlt`, `lastError`, `companyName`) cleanly or scope extra multi-row fixtures appropriately.

## Rollout / Rollback

- Purely frontend + OpenSpec change with zero database migrations or backend changes; rollback is a single git revert of the milestone commit.
