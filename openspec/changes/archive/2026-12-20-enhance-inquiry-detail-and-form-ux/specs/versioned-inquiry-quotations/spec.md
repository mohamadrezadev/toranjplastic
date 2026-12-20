## MODIFIED Requirements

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
