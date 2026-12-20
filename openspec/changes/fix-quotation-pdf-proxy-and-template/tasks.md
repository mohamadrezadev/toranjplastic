# Tasks

## 1. OpenSpec & Documentation
- [x] 1.1 Create `openspec/changes/fix-quotation-pdf-proxy-and-template/` with `proposal.md`, delta spec, `design.md`, and `tasks.md`.
- [x] 1.2 Generate interactive HTML design preview at `docs/previews/proforma-preview.html` for stakeholder review across `PRODUCT`, `INJECTION_SERVICE`, and `MATERIAL`.

## 2. Frontend Same-Origin PDF Proxy
- [x] 2.1 Add `frontend/src/app/api/account/inquiries/[id]/quotations/[quotationId]/pdf/route.ts`.
- [x] 2.2 Add `frontend/src/app/api/admin/inquiries/[id]/quotations/[quotationId]/pdf/route.ts`.
- [x] 2.3 Update `customerQuotationPdfUrl` in `frontend/src/lib/customer-quotations.ts` to return the same-origin proxy path.
- [x] 2.4 Update `adminQuotationPdfUrl` in `frontend/src/features/admin-inquiries/quotations/api.ts` to return the same-origin proxy path.

## 3. Backend Branded A4 PDF Template
- [x] 3.1 Add `quotationPdfSelect` and `QuotationPdfRow` in `backend/src/quotations/quotation.mapper.ts` without changing public DTOs.
- [x] 3.2 Update `pdfRowForStaff` and `pdfRowForCustomer` in `backend/src/quotations/quotations.service.ts` to use `quotationPdfSelect`.
- [x] 3.3 Upgrade `backend/src/quotations/quotation-pdf.service.ts` with Toranj vector logo, `Vazirmatn` Regular/Bold, Jalali dates, seller/buyer boxes, inquiry-type specs strip, bordered table, totals card, terms, signatures, and disclaimer.

## 4. Verification & Archive
- [x] 4.1 Expand `backend/src/quotations/quotation-pdf.service.spec.ts` for `PRODUCT`, `INJECTION_SERVICE`, and `MATERIAL` snapshots.
- [x] 4.2 Confirm backend tests, backend typecheck, frontend tests, and `pnpm check:architecture` pass.
- [ ] 4.3 Verify real PDF download on `https://toranjplastic.ir` after deploy and inspect Persian shaping visually.
- [ ] 4.4 Run `openspec archive fix-quotation-pdf-proxy-and-template` after verification.
