## Why

Live inspection of the admin inquiry detail (`/admin/inquiries/[id]`), customer inquiry detail (`/account/inquiries/[id]`), and single-page inquiry forms (`/inquiry/*`) in GitHub Issue #32 revealed usability gaps that slow down telephone support, quotation review, and request submission: the admin header omits the customer `trackingCode` (`TRJ-...`), long quotation numbers squeeze the admin quotation column and lack an inline line-item/terms breakdown, the customer detail view omits submitted fields (`quantityUnit`, `color`, `application`, `specifications`, etc.), uses the generic site `<title>`, and hides per-item `unitPriceRials`, while the inquiry form suffers from `<legend>` float spacing, missing pre-submit attachment preview/removal, and silent fallback when selecting an empty product category. Addressing these gaps now aligns production UI with the approved prototypes in `docs/previews/ui-fixes-prototypes.html` (Tabs 7 and 8) without altering backend API contracts or security boundaries.

## What Changes

- **Admin Inquiry Detail & Quotation Panel (`/admin/inquiries/[id]`)**:
  - Widen `AdminHeader` `eyebrow` to `ReactNode` and display the inquiry's LTR-isolated `trackingCode` (`TRJ-...`) alongside type and version, plus render any distinct `partDescription`, `moldStatus`, `materialRequestKind`, and `materialCondition` fields.
  - Tune `.detailGrid` column proportions at `1056px`/`1280px` and format long `quotationNumber` values (`TP-...`) with LTR isolation and wrapping so cards and controls stay uncrowded.
  - Add an expandable native `<details>`/`<summary>` section («مشاهده اقلام و شرایط نسخه ارسال‌شده») on visible quotation cards in `QuotationPanel` displaying line items (description, quantity, unit, `unitPriceRials`, `lineTotalRials`), financial summary (`subtotalRials`, `discountRials`, `taxRials`, `additionalCostRials`, `totalRials`), commercial terms, and notes.
- **Customer Inquiry Detail & Quotations (`/account/inquiries/[id]`)**:
  - Export route-level `metadata.title` (`جزئیات درخواست`, resolving to `جزئیات درخواست | ترنج پلاستیک`) while preserving `robots: { index: false, follow: false }` and `no-store`.
  - Render all submitted non-null fields (`quantityUnit`, `color`, `application`, `specifications`, `partDescription`, `moldStatus`, and Persian-labeled `materialRequestKind`/`materialCondition`) in a responsive metadata grid (`3` columns desktop, `2` tablet, `1` mobile).
  - Add **«بهای واحد» (`unitPriceRials`)** to each item row in `CustomerQuotations` (4-column aligned grid on wide viewports, explicitly labeled stacked layout on narrow phones).
- **Single-Page Inquiry Form (`/inquiry/*`)**:
  - Remove `float: inline-start` from `.section legend` in `Inquiry.module.css` to fix `<fieldset>` vertical rhythm.
  - Upgrade `attachmentField` (`/inquiry/injection`) to show the selected filename (LTR-isolated), formatted file size (KB/MB), and a `×` remove button (`>= 44x44px` mobile touch target) that resets the file input before submission.
  - Remove the silent `matches.length > 0 ? matches : options` fallback on `/inquiry/product`, clear stale `productId` on category switch, and show a neutral Persian guidance message when a selected category has zero published products.
- **Explicit Non-Goals (v1 Product Constraints)**:
  - Does NOT introduce shopping carts, online checkout/payment, live inventory counts, automatic price calculation from catalog items, or unapproved price/capacity/lead-time claims.
  - Does NOT change backend DTO schemas, database tables, or customer isolation (`InternalNote` and `editVersion` remain strictly excluded from customer DTOs and UI).

## Capabilities

### New Capabilities

### Modified Capabilities
- `admin-inquiry-operations`: Display `trackingCode` in the `/admin/inquiries/[id]` header, ensure complete submitted-field display and responsive `.detailGrid` proportions at `1056px`/`1280px` and mobile viewports.
- `versioned-inquiry-quotations`: Add an expandable native `<details>` line-item/totals/terms disclosure on visible quotation cards in Admin `QuotationPanel` and safe wrapping for long `quotationNumber` values.
- `customer-portal-experience`: Export route-specific `metadata.title` with `noindex, nofollow` on `/account/inquiries/[id]` and render all submitted technical/delivery fields in a responsive RTL metadata grid.
- `customer-quotation-response`: Display per-item `unitPriceRials` («بهای واحد») with tabular LTR numerals across desktop, tablet, and mobile viewports while preserving immutable summary ordering and non-ecommerce rules.
- `guided-inquiry-form`: Remove `.section legend` float distortion, add pre-submit attachment preview/size/`×` removal on `/inquiry/injection`, and show explicit neutral empty-category feedback without silent fallback on `/inquiry/product`.

## Impact

- **Frontend components & routes**: `AdminContent.tsx`, `app/admin/inquiries/[id]/page.tsx`, `app/admin/inquiries/Inquiry.module.css`, `features/admin-inquiries/quotations/QuotationPanel.tsx`, `Quotation.module.css`, `app/account/inquiries/[id]/page.tsx`, `components/account/PortalPage.module.css`, `components/account/CustomerQuotations.tsx`, `CustomerQuotations.module.css`, `app/inquiry/InquiryForm.tsx`, `app/inquiry/Inquiry.module.css`.
- **Tests & E2E fixtures**: Unit/component tests (`admin-inquiry-pages.test.tsx`, `QuotationPanel.test.tsx`, `account-pages.test.tsx`, `CustomerQuotations.test.tsx`, `inquiry-form.test.tsx`), `e2e/mock-content-server.mjs`, Playwright E2E specs, and `e2e/astryx-baseline-visual.spec.ts` (line 44 stale wizard assertion + snapshots).
- **Backend / Database**: No backend API, Prisma schema, or migration changes required; all required fields already exist in verified allowlisted DTOs.
