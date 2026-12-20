# Fix quotation PDF proxy and branded A4 template

## Why
1. On production (`https://toranjplastic.ir`), both the customer and admin **«دریافت PDF خصوصی»** links currently render `BACKEND_API_URL` (`http://toranj-backend-ccy-service/api/v1/...`) directly into browser `href` attributes. Because that hostname is internal to the container network, downloading a quotation PDF fails for every user and staff member.
2. The current backend PDF output (`backend/src/quotations/quotation-pdf.service.ts`) is a minimal single-column layout without Toranj's brand symbol, seller/buyer details, tabular item breakdown, Jalali dates, or inquiry-type technical context.

## What Changes
- **Same-origin Next.js PDF proxy routes:** Add authenticated streaming route handlers mirroring the existing inquiry attachment proxy pattern:
  - `frontend/src/app/api/account/inquiries/[id]/quotations/[quotationId]/pdf/route.ts`
  - `frontend/src/app/api/admin/inquiries/[id]/quotations/[quotationId]/pdf/route.ts`
- **Relative PDF download URLs:** Update `customerQuotationPdfUrl` (`frontend/src/lib/customer-quotations.ts`) and `adminQuotationPdfUrl` (`frontend/src/features/admin-inquiries/quotations/api.ts`) to return same-origin `/api/account/...` and `/api/admin/...` paths instead of `BACKEND_API_URL`.
- **Branded A4 Persian PDF layout:** Upgrade `QuotationPdfService` in `backend/src/quotations/quotation-pdf.service.ts` using the existing `pdfkit` + `vazirmatn` dependencies and vector coordinates from `frontend/public/branding/toranj-symbol-dots.svg`:
  - Top accent bar, Toranj vector dot symbol, seller details, and document metadata card with Jalali issue and validity dates.
  - Enriched server-only `quotationPdfSelect` / `QuotationPdfRow` in `quotation.mapper.ts` adding safe inquiry/owner context (no internal notes, no draft exposure, no changes to public JSON DTOs).
  - Inquiry-type-specific technical specs strip for `PRODUCT`, `INJECTION_SERVICE`, `MATERIAL`, and `GENERAL_CONTACT`.
  - Bordered RTL item table with zebra rows and multi-page overflow support.
  - Totals summary card, commercial terms card, signature boxes, and non-tax-invoice disclaimer footer.

## Affected Capabilities
- `versioned-inquiry-quotations`

## Explicit Non-Goals
- No inquiry submission receipt PDF (only sent/historical quotations produce PDFs).
- No shopping cart, online payment, live inventory, or automatic pricing.
- No database schema migration or public storage URLs (PDFs continue streaming on demand with `Cache-Control: private, no-store`).
- No `InternalNote` or staff-only metadata in customer PDFs or DTOs.
