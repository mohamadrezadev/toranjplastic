## MODIFIED Requirements

### Requirement: Private deterministic PDF delivery
The backend SHALL render a branded A4 Persian RTL PDF from the immutable sent quotation snapshot (enriched with safe read-only inquiry and owner context for that quotation) and stream it only from authenticated owner-scoped or authorized staff endpoints. The frontend MUST link to same-origin Next.js proxy routes (`/api/account/inquiries/:id/quotations/:quotationId/pdf` and `/api/admin/inquiries/:id/quotations/:quotationId/pdf`) rather than exposing `BACKEND_API_URL` to the browser. Responses MUST use `application/pdf`, a safe filename, `Cache-Control: private, no-store`, and `X-Content-Type-Options: nosniff`; public URLs, raw storage paths, `InternalNote` content, and draft PDFs are forbidden.

#### Scenario: Owner downloads the current PDF via same-origin proxy
- **WHEN** the authenticated inquiry owner opens the PDF link on the customer portal at 360, 390, 768, or 1280px
- **THEN** the link SHALL target `/api/account/inquiries/:id/quotations/:quotationId/pdf` (never an internal backend hostname)
- **AND** the proxy SHALL stream a valid A4 Persian RTL PDF containing the Toranj symbol, Jalali dates, seller/buyer details, inquiry-type specs (`PRODUCT`, `INJECTION_SERVICE`, `MATERIAL`, or `GENERAL_CONTACT`), exact stored items/totals, commercial terms, and non-tax-invoice disclaimer with `Cache-Control: private, no-store`

#### Scenario: Staff downloads a quotation PDF via same-origin proxy
- **WHEN** an authorized staff member opens the PDF link on the admin inquiry detail page
- **THEN** the link SHALL target `/api/admin/inquiries/:id/quotations/:quotationId/pdf` and SHALL stream the same deterministic PDF with `Cache-Control: private, no-store`

#### Scenario: Unauthorized or draft PDF request
- **WHEN** an anonymous user, non-owner customer, or staff account without `QUOTATION_MANAGEMENT` requests the PDF via backend or proxy, or anyone requests a `DRAFT` quotation PDF
- **THEN** the endpoint SHALL return 401, safe 404, or 403 as appropriate with `Cache-Control: private, no-store` and SHALL send no PDF bytes, internal notes, or private paths
