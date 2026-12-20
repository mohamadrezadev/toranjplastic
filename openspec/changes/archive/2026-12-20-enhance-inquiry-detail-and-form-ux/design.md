## Context

GitHub Issue #32 (and Comment #1) identifies five frontend UI/UX defects across the inquiry detail pages (`/admin/inquiries/[id]`, `/account/inquiries/[id]`) and the single-page inquiry form (`/inquiry/*`), paired with reference prototypes in `docs/previews/ui-fixes-prototypes.html` (Tab 7 `جزئیات استعلام` and Tab 8 `فرم ثبت استعلام`). Inspection of NestJS (`backend/src/inquiries/prisma-inquiry.repository.ts`, `backend/src/quotations/quotation.mapper.ts`) and frontend DTO mappers (`frontend/src/lib/inquiries.ts`, `frontend/src/lib/customer-quotations.ts`, `frontend/src/features/admin-inquiries/types.ts`, `quotations/types.ts`) confirms that all required fields (`trackingCode`, `quantityUnit`, `color`, `application`, `specifications`, `moldStatus`, `materialRequestKind`, `materialCondition`, `unitPriceRials`, `items[]`, adjustments, and commercial terms) are already returned by the backend with `InternalNote` and `editVersion` strictly stripped from customer payloads.

## Goals / Non-Goals

**Goals:**
- Surface `trackingCode` in `/admin/inquiries/[id]` header, tune `.detailGrid` proportions at `1056px`/`1280px`, wrap long `quotationNumber` values cleanly, and add a Server-Component-compatible expandable `<details>` line-items/totals/terms breakdown on non-draft admin quotation cards.
- Export dedicated `metadata.title` (`جزئیات درخواست`) with `noindex, nofollow` on `/account/inquiries/[id]`, display all submitted non-null fields (`quantityUnit`, `color`, `application`, `specifications`, `partDescription`, `moldStatus`, `materialRequestKind`, `materialCondition`) in a responsive metadata grid, and show per-item `unitPriceRials` («بهای واحد») in `CustomerQuotations`.
- Fix `<fieldset>`/`<legend>` float spacing in `Inquiry.module.css`, add pre-submit attachment filename/size preview and `×` removal on `/inquiry/injection`, and replace the silent empty-category fallback on `/inquiry/product` with clear neutral Persian guidance.
- Maintain strict Astryx architecture compliance (`pnpm check:architecture`), RTL (`dir="rtl"`), Light/Dark themes, and zero horizontal overflow across `360`, `390`, `768`, and `1280` viewports.

**Non-Goals:**
- No backend API or Prisma schema changes (no migrations needed).
- No e-commerce features (no cart, online checkout, live stock, or catalog-derived auto-pricing).
- No enabling file attachments on `/inquiry/product` (attachments remain scoped to `/inquiry/injection` per `customer-inquiries` spec and `actions.ts`).

## Decisions

1. **Keep `QuotationPanel.tsx` as a Server Component using native `<details>`/`<summary>`**:
   - *Rationale*: `QuotationPanel` renders inside the async Server Component `AdminInquiryDetailPage`. Using native `<details>`/`<summary>` (matching `CustomerQuotations.tsx` and `InquiryForm.tsx`) works with zero client JS, avoids converting `QuotationPanel` into a Client Component, and matches prototype Tab 7 (`open={quotation.status === "SENT"}` keeps the active sent version immediately inspectable while older superseded/answered versions stay compact).
   - *Alternative considered*: Astryx `<Collapsible>` (requires client-side toggle state/wrapper). Native `<details>` with `--control-min-height` (`44px`) on `<summary>` is simpler and progressively enhanced.

2. **Widen `AdminHeader` `eyebrow?: ReactNode` in `AdminContent.tsx`**:
   - *Rationale*: `AdminHeader` currently restricts `eyebrow` to `string`, preventing `<DirectionalData>{item.trackingCode}</DirectionalData>` isolation inside the header eyebrow. Widening to `ReactNode` is backward-compatible for all existing string callers (`admin/inquiries/page.tsx`, `admin/staff/[id]/page.tsx`, `admin/users/[id]/page.tsx`).

3. **Responsive 4-column quotation item grid in `CustomerQuotations` with labeled mobile fallback**:
   - *Rationale*: At `> 35rem` (covering `768` and `1280`), a CSS Grid (`1.8fr 0.7fr 1fr 1fr`) with a header row (`شرح قلم`, `مقدار`, `بهای واحد`, `مبلغ کل`) matches Tab 7 directly. Below `<= 35rem` (`360`/`390`), hiding the header row and stacking each item with explicit mobile labels (`بهای واحد:` and `مبلغ کل:`) prevents ambiguity and horizontal overflow.
   - *Constraint*: `<MetadataList className={styles.totals}>` remains placed before the accept `<form>` to preserve `account-presentation.spec.ts` document-order invariants.

4. **Empty category validation safety on `/inquiry/product`**:
   - *Rationale*: In `InquiryForm.tsx`, returning `matches` directly (without `options` fallback) and clearing `productId` on category change prevents cross-category stale product submission. When `filteredProducts.length === 0`, rendering `<option value="">— محصولی منتشر نشده —</option>` inside a `<Select required>` (and disabling or guarding submit if empty) ensures HTML5 constraint validation and client submit guards prevent firing an invalid POST to `/api/v1/inquiries/product`. Keeping `<Select required>` enabled with only the empty option lets native constraint validation highlight the field cleanly on submit without bypassing `required` (whereas `disabled` on `<select>` skips HTML5 `required` validation).

5. **Accessible `44x44px` attachment picker & `×` clear button in `InquiryForm.tsx`**:
   - *Rationale*: `inquiries.spec.ts` enforces `>= 44x44px` bounding boxes on all visible interactive controls at `360`/`390`. Using a visually-hidden `<input type="file" name="attachment" ref={attachmentInputRef}>` paired with a standard `Button` (`انتخاب فایل` / `تغییر فایل`, `min-height: var(--control-min-height)`) and a `44x44px` `×` remove `<button type="button">` ensures `createInquiryAction` reads the `FormData` file when present and receives an empty file when cleared (`inputRef.current.value = ""`).

6. **API/Data Boundaries & Security Controls**:
   - All data displayed comes from existing allowlisted server-side fetches (`getAdminInquiry`, `listAdminQuotations`, `getInquiry`, `listCustomerQuotations`) with `cache: "no-store"`.
   - `app/account/inquiries/[id]/page.tsx` explicitly sets `robots: { index: false, follow: false }` alongside `title: "جزئیات درخواست"`.
   - `InternalNote` and `editVersion` remain strictly excluded from customer components and DTO validators.

7. **Test Strategy & E2E Fixtures**:
   - Unit/component tests (`vitest` + `testing-library` + `jest-axe`) verify every new field, empty-category guidance, file preview/removal, `unitPriceRials`, and `<details>` breakdown.
   - `frontend/e2e/mock-content-server.mjs` adds non-destructive fixture support (e.g. an empty category `category-empty` or cookie-gated modes for full inquiry metadata and long quotation numbers) while keeping existing `inquiry-1`/`category-1` defaults intact for legacy specs.
   - `frontend/e2e/astryx-baseline-visual.spec.ts:44` stale `"مرحله 1 از 3"` check is updated to match the single-page inquiry form, and affected visual snapshots are verified and regenerated after all visual checks pass.

## Risks / Trade-offs

- [Visual regression snapshots in `astryx-baseline-visual.spec.ts` fail due to intentional UI updates] → Inspect rendered screenshots across `360`/`390`/`768`/`1280` in Light & Dark themes first, fix any layout defects, and then regenerate the affected snapshots cleanly.
- [Modifying `CustomerQuotations` item row DOM breaks existing unit test assertion `"قطعه نمونه — 2 عدد"`] → Update `CustomerQuotations.test.tsx` to assert description, quantity+unit, `unitPriceRials` («بهای واحد»), and `lineTotalRials` cleanly.
- [Adding an extra category in `mock-content-server.mjs` could affect `/products` or `/inquiry/product` E2E specs] → Check `public-content.spec.ts` and `inquiries.spec.ts` first, or scope empty-category fixture cleanly if needed so all existing E2E specs pass.

## Rollout / Rollback

- Purely frontend + OpenSpec change with zero schema/API migrations; rollback is a single git revert of the milestone commit without data impact.
