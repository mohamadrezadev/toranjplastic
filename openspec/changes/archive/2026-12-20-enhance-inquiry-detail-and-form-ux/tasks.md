## 1. OpenSpec & Architecture Preparation

- [x] 1.1 Create and validate OpenSpec change `enhance-inquiry-detail-and-form-ux` (`openspec validate enhance-inquiry-detail-and-form-ux --strict`) covering `admin-inquiry-operations`, `versioned-inquiry-quotations`, `customer-portal-experience`, `customer-quotation-response`, and `guided-inquiry-form`.

## 2. Admin Inquiry Detail & Quotation Panel (`frontend/`)

- [x] 2.1 Widen `AdminHeader` `eyebrow?: ReactNode` in `frontend/src/components/admin/AdminContent.tsx` and render LTR-isolated `item.trackingCode` (`TRJ-...`) in `frontend/src/app/admin/inquiries/[id]/page.tsx` along with any distinct `partDescription`, `moldStatus`, `materialRequestKind`, and `materialCondition` fields.
- [x] 2.2 Update `frontend/src/app/admin/inquiries/Inquiry.module.css` (`.detailGrid` proportions at `1056px`/`1280px`) and `frontend/src/features/admin-inquiries/quotations/QuotationPanel.tsx` + `Quotation.module.css` to wrap long `quotationNumber` values cleanly and render expandable `<details>` («مشاهده اقلام و شرایط نسخه ارسال‌شده») with line items (`unitPriceRials`, `lineTotalRials`), financial summary, terms, and notes.
- [x] 2.3 Update `frontend/src/app/admin/inquiries/admin-inquiry-pages.test.tsx` and add `frontend/src/features/admin-inquiries/quotations/QuotationPanel.test.tsx` covering `trackingCode`, long `quotationNumber`, expandable `<details>` contents, and `jest-axe` accessibility.

## 3. Customer Inquiry Detail & Quotations (`frontend/`)

- [x] 3.1 Export `metadata` (`title: "جزئیات درخواست"`, `robots: { index: false, follow: false }`) and render `quantityUnit`, `color`, `application`, `specifications`, distinct `partDescription`, `moldStatus`, and Persian-labeled `materialRequestKind`/`materialCondition` in `frontend/src/app/account/inquiries/[id]/page.tsx` while updating `.details` grid columns in `frontend/src/components/account/PortalPage.module.css`.
- [x] 3.2 Add **«بهای واحد» (`unitPriceRials`)** with tabular LTR numerals in `frontend/src/components/account/CustomerQuotations.tsx` and `CustomerQuotations.module.css` (4-column grid on desktop/tablet, labeled stacked rows on mobile, totals `<MetadataList>` before accept `<form>`).
- [x] 3.3 Update `frontend/src/app/account/account-pages.test.tsx` and `frontend/src/components/account/CustomerQuotations.test.tsx` to verify metadata export, complete submitted fields, and `unitPriceRials` display.

## 4. Single-Page Inquiry Form Polish (`frontend/`)

- [x] 4.1 Remove `float: inline-start` from `.section legend` in `frontend/src/app/inquiry/Inquiry.module.css` and upgrade `attachmentField` in `frontend/src/app/inquiry/InquiryForm.tsx` + `Inquiry.module.css` to preview selected filename (LTR-isolated), formatted size, and a `×` remove button (`>= 44x44px` mobile touch target) that clears the file input before submit.
- [x] 4.2 Fix empty-category handling on `/inquiry/product` in `frontend/src/app/inquiry/InquiryForm.tsx` (remove `options` fallback, clear stale `productId`, display neutral Persian guidance message, and prevent empty product submission).
- [x] 4.3 Update `frontend/src/app/inquiry/inquiry-form.test.tsx` to test empty-category guidance without fallback and attachment selection preview + `×` removal.

## 5. E2E Mock Server, Playwright Verification & Quality Gates

- [x] 5.1 Extend `frontend/e2e/mock-content-server.mjs` and Playwright specs (`inquiries.spec.ts`, `inquiry-presentation.spec.ts`, `account-presentation.spec.ts`, `admin-inquiries-presentation.spec.ts`, `quotations.spec.ts`) to cover all Issue #32 changes at `360`, `390`, `768`, and `1280` viewports in Light & Dark themes with zero horizontal overflow, and fix stale line 44 + regenerate verified snapshots in `frontend/e2e/astryx-baseline-visual.spec.ts`.
- [x] 5.2 Run and pass `openspec validate enhance-inquiry-detail-and-form-ux --strict`, `pnpm check:architecture`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, and `pnpm test:e2e:frontend`.
