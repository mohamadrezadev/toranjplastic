## MODIFIED Requirements

### Requirement: Explicit admin inquiry detail contract
Admin detail SHALL include the submitted inquiry data, readable `trackingCode`, owner summary, current assignee summary, current version, allowed transitions, customer-safe status history, assignment history, and internal notes through an allowlisted Admin mapper. The `/admin/inquiries/[id]` header SHALL display the LTR-isolated `trackingCode` alongside inquiry type and version, and submitted-data metadata SHALL present all non-null customer fields (including distinct `partDescription`, `moldStatus`, and Persian-labeled `materialRequestKind` and `materialCondition`) separately from staff-only operational data. It MUST NOT serialize raw Prisma objects, credentials, sessions, password data, or unrelated customer records.

#### Scenario: Admin opens one inquiry
- **WHEN** an active Admin requests an existing inquiry identifier
- **THEN** the backend SHALL return the explicit Admin DTO
- **AND** `/admin/inquiries/[id]` SHALL display the LTR-isolated `trackingCode` (`TRJ-...`) in the page header and present all submitted data separately from staff-only operational data

#### Scenario: Inquiry does not exist
- **WHEN** an Admin requests an unknown inquiry identifier
- **THEN** the backend SHALL return a safe 404 without stack trace or unrelated data

#### Scenario: Customer cannot access admin detail or internal notes
- **WHEN** an authenticated Customer requests `/api/v1/admin/inquiries/:id` or views their own inquiry detail
- **THEN** the admin endpoint SHALL return 403 and the customer view SHALL never expose `InternalNote`, assignee metadata, or staff-only versions

### Requirement: Admin inquiry frontend states
The frontend SHALL provide `/admin/inquiries` and `/admin/inquiries/[id]` in Persian RTL with URL-based filters, a desktop table, mobile cards, assignment controls, allowed-status controls, staff-only notes, timelines, readable detail grid proportions at desktop widths (including `1056px` and `1280px`), and explicit loading, empty, error, conflict, success, disabled, and focus states. Private pages SHALL be `noindex` and all server reads SHALL be uncached (`no-store`).

#### Scenario: Version conflict occurs in the detail UI
- **WHEN** a mutation returns `INQUIRY_VERSION_CONFLICT`
- **THEN** the UI SHALL state that another person changed the inquiry, SHALL offer an explicit refresh action, and SHALL NOT silently retry the mutation

#### Scenario: Required viewports and themes are verified
- **WHEN** inbox and detail screens are tested at 360, 390, 768, and 1280 pixels (as well as 1056px desktop layout) in light and dark themes
- **THEN** controls, timelines, filters, tables/cards, quotation cards, feedback, keyboard navigation, and focus SHALL remain usable without unintended horizontal overflow or cramped sidebar squeezing
