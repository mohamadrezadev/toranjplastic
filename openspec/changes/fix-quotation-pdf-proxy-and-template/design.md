# Design — Fix Quotation PDF Proxy and Branded A4 Template

## Architecture & Data Boundaries
- **Frontend (`frontend/`):**
  - Two thin Route Handlers forward authenticated requests using `protectedHeaders()` to `BACKEND_API_URL`, preserving `content-type`, `content-disposition`, `cache-control: private, no-store`, and `x-content-type-options: nosniff`.
  - `customerQuotationPdfUrl` and `adminQuotationPdfUrl` emit same-origin relative URLs only.
  - Matches existing attachment proxy architecture (`frontend/src/app/api/account/inquiries/[id]/attachments/[attachmentId]/route.ts`).
  - No frontend-to-backend imports or new feature cycles.
- **Backend (`backend/`):**
  - `quotation.mapper.ts` adds `quotationPdfSelect` and `QuotationPdfRow` strictly for PDF rendering. Existing `quotationSelect`, `QuotationRow`, and public/admin JSON DTOs remain unchanged.
  - `quotations.service.ts` uses `quotationPdfSelect` in `pdfRowForStaff` and `pdfRowForCustomer`, keeping the exact owner predicate and allowed status list (`SENT`, `SUPERSEDED`, `ACCEPTED`, `REJECTED`).
  - `QuotationPdfService` renders A4 vector PDFs using existing `pdfkit` + `vazirmatn` (`Regular` and `Bold`) dependencies with Toranj's 81-dot vector logo coordinates embedded directly from `frontend/public/branding/toranj-symbol-dots.svg`. Zero new runtime dependencies and no Chromium required in `node:24-alpine`.

## Security Controls
- All private responses enforce `Cache-Control: private, no-store` and `X-Content-Type-Options: nosniff`.
- `BACKEND_API_URL` is never leaked to client HTML or `href` attributes.
- `InternalNote`, `editVersion`, creator/sender staff IDs, and `DRAFT` quotations are excluded from `quotationPdfSelect`.
- Ownership and capability checks stay 100% server-side in NestJS.

## Test Strategy
- Backend unit tests (`quotation-pdf.service.spec.ts`) cover minimal snapshot rendering and enriched A4 snapshots for `PRODUCT`, `INJECTION_SERVICE`, and `MATERIAL`.
- Backend `typecheck` and frontend `typecheck`, `CustomerQuotations.test.tsx`, and `pnpm check:architecture`.
- Live verification after deployment on `https://toranjplastic.ir` confirming real PDF download for both admin and customer accounts.

## Rollout & Rollback
- **Rollout:** Deploy frontend and backend together (zero DB migrations, zero env changes).
- **Rollback:** Revert the commit/image; no database state or schema is modified.
