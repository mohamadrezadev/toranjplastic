# versioned-inquiry-quotations Specification

## Purpose
TBD - created by archiving change add-versioned-quotations. Update Purpose after archive.
## Requirements
### Requirement: Manual quotation drafts and server-derived totals
Authorized staff SHALL create and edit one draft quotation per inquiry with 1 through 50 snapshot items, bounded commercial terms, an expiry date, and monetary amounts represented as non-negative integer IRR strings. The backend MUST derive subtotal and final total from item and adjustment inputs and MUST NOT obtain price, availability or delivery promises automatically from catalog or inventory data.

#### Scenario: Sales creates a valid draft
- **WHEN** authorized staff submits valid manually entered items and terms for an eligible inquiry
- **THEN** the backend SHALL create the next quotation version with server-derived totals and return an explicit Admin DTO

#### Scenario: Client supplies inconsistent totals
- **WHEN** submitted line or final totals do not match the backend calculation or overflow accepted bounds
- **THEN** the backend SHALL reject the command and SHALL persist no quotation data

### Requirement: Optimistic immutable quotation versions
Draft updates SHALL require the current quotation `expectedVersion`. A sent quotation and its items MUST be immutable; revising a sent quotation SHALL create a new draft version cloned from its snapshot. At most one draft and one current sent version SHALL exist for an inquiry.

#### Scenario: Staff revises a sent quotation
- **WHEN** authorized staff starts a revision of the current sent version
- **THEN** the backend SHALL create a new numbered version as DRAFT and SHALL leave the sent snapshot unchanged

#### Scenario: Two staff members update one draft version
- **WHEN** concurrent updates use the same expected version
- **THEN** exactly one SHALL commit and the loser SHALL receive a stable 409 without partial item or audit writes

### Requirement: Atomic send and Quoted gate
Sending a valid draft SHALL atomically mark that version `SENT`, record sender and server time, supersede the previous current sent version, transition an eligible Inquiry to `QUOTED`, increment the Inquiry version, and append status history plus metadata-only audit. No other endpoint SHALL create `QUOTED` without a sent quotation.

#### Scenario: Staff sends a valid draft
- **WHEN** an authorized staff account sends the current valid draft with matching quote and inquiry versions
- **THEN** all quotation and inquiry effects SHALL commit once and the sent version SHALL become immutable and customer-visible

#### Scenario: Any send prerequisite or write fails
- **WHEN** the draft is invalid/stale, the inquiry is ineligible, or a required write fails
- **THEN** the backend SHALL return a safe validation/conflict error and SHALL leave quotation, inquiry, history and audit state unchanged

### Requirement: Owner-safe quotation reads
Customer quotation list/detail endpoints SHALL include the authenticated inquiry owner in their database predicates and SHALL expose only `SENT` or later customer-visible versions through allowlisted DTOs. Drafts, internal cost, staff-only metadata and quotations belonging to another customer MUST remain undisclosed, and all private responses SHALL be `no-store`.

#### Scenario: Owner views a sent quotation
- **WHEN** the inquiry owner requests its current sent quotation
- **THEN** the backend SHALL return its version, number, item snapshots, computed amounts, validity and commercial terms without staff-only fields

#### Scenario: Customer probes a draft or foreign quotation
- **WHEN** a customer requests a draft, an unknown quotation, or a quotation for another owner's inquiry
- **THEN** the backend SHALL return the same safe 404 and disclose neither existence nor commercial data

### Requirement: Private deterministic PDF delivery
The backend SHALL render a branded A4 Persian RTL PDF from the immutable sent quotation snapshot (enriched with safe read-only inquiry and owner context for that quotation) and stream it only from authenticated owner-scoped or authorized staff endpoints. The frontend MUST link to same-origin Next.js proxy routes (`/api/account/inquiries/:id/quotations/:quotationId/pdf` and `/api/admin/inquiries/:id/quotations/:quotationId/pdf`) rather than exposing `BACKEND_API_URL` to the browser. Responses MUST use `application/pdf`, a safe filename, `Cache-Control: private, no-store`, and `X-Content-Type-Options: nosniff`; public URLs, raw storage paths, `InternalNote` content, and draft PDFs are forbidden.

#### Scenario: Owner downloads the current PDF
- **WHEN** the authenticated inquiry owner opens the PDF link on the customer portal at 360, 390, 768, or 1280px
- **THEN** the link SHALL target `/api/account/inquiries/:id/quotations/:quotationId/pdf` (never an internal backend hostname)
- **AND** the proxy SHALL stream a valid A4 Persian RTL PDF containing the Toranj symbol, Jalali dates, seller/buyer details, inquiry-type specs (`PRODUCT`, `INJECTION_SERVICE`, `MATERIAL`, or `GENERAL_CONTACT`), exact stored items/totals, commercial terms, and non-tax-invoice disclaimer with `Cache-Control: private, no-store`

#### Scenario: Staff downloads a quotation PDF via same-origin proxy
- **WHEN** an authorized staff member opens the PDF link on the admin inquiry detail page
- **THEN** the link SHALL target `/api/admin/inquiries/:id/quotations/:quotationId/pdf` and SHALL stream the same deterministic PDF with `Cache-Control: private, no-store`

#### Scenario: Unauthorized PDF request
- **WHEN** an anonymous user, non-owner customer, or staff account without `QUOTATION_MANAGEMENT` requests the PDF via backend or proxy, or anyone requests a `DRAFT` quotation PDF
- **THEN** the endpoint SHALL return 401, safe 404, or 403 as appropriate with `Cache-Control: private, no-store` and SHALL send no PDF bytes, internal notes, or private paths

### Requirement: Responsive quotation interfaces
The Admin inquiry detail SHALL provide accessible Persian RTL draft, item, totals, revision and send controls, and each non-draft quotation card (`SENT`, `ACCEPTED`, `REJECTED`, `SUPERSEDED`) SHALL wrap long LTR-isolated `quotationNumber` values cleanly and provide an expandable native `<details>`/`<summary>` section («مشاهده اقلام و شرایط نسخه ارسال‌شده») displaying line items (`description`, `quantity`, `unit`, `unitPriceRials`, `lineTotalRials` with tabular LTR numerals), financial summary (`subtotalRials`, `discountRials`, `taxRials`, `additionalCostRials`, `totalRials`), expiry/delivery/payment terms, and notes; the customer detail SHALL provide sent-version cards and private PDF download. Both interfaces SHALL cover loading, empty, validation, conflict, success and disabled states without unintended overflow at 360, 390, 768 and 1280 pixels (and 1056px admin desktop) in light and dark themes.

#### Scenario: Staff edits line items on mobile
- **WHEN** the quotation editor is used at 360 or 390 pixels
- **THEN** item fields, amount labels, validation and actions SHALL remain readable and usable without a clipped desktop table or horizontal page scroll

#### Scenario: Staff inspects sent quotation items and long quotation number in Admin detail
- **WHEN** an authorized staff member views a non-draft quotation card on `/admin/inquiries/[id]` at 360, 390, 768, 1056, or 1280 pixels in light or dark theme
- **THEN** the LTR-isolated `quotationNumber` SHALL wrap cleanly without squeezing badges or PDF actions
- **AND** expanding «مشاهده اقلام و شرایط نسخه ارسال‌شده» SHALL display all snapshot line items with `unitPriceRials` and `lineTotalRials`, financial adjustments/totals, and commercial terms without exposing or altering `DRAFT` PDFs or `InternalNote` data

#### Scenario: Customer has no sent quotation
- **WHEN** the owner opens an inquiry without a sent version
- **THEN** the UI SHALL show a neutral empty state and SHALL NOT imply a price, availability or delivery commitment

#### Scenario: Unauthorized access to private quotation remains denied
- **WHEN** an anonymous user or non-owner customer requests an admin quotation list or private quotation PDF
- **THEN** the backend SHALL deny access (401/403/safe 404) with `Cache-Control: private, no-store` and zero commercial data disclosure

### Requirement: Customer notification on official quotation issuance
When an authorized sales representative or administrator transitions a quotation to `SENT` status, the backend SHALL dispatch an SMS notification to the inquiry owner's mobile number.

#### Scenario: Quotation issued and customer notified
- **WHEN** a quotation is successfully marked as `SENT`
- **THEN** an SMS notification containing the inquiry ID, quotation number, and a link to the customer account portal SHALL be dispatched to the customer's verified mobile number

