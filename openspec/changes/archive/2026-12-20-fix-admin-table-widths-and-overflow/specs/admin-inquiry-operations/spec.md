## MODIFIED Requirements

### Requirement: Admin inquiry frontend states
The frontend SHALL provide `/admin/inquiries` and `/admin/inquiries/[id]` in Persian RTL with URL-based filters, a proportional-width desktop table (wider request and customer columns, compact type, status, assignee, and date columns, and `DirectionalData` for tracking code and mobile), mobile cards, assignment controls, allowed-status controls, staff-only notes, timelines, readable detail grid proportions at desktop widths (including `1056px` and `1280px`), and explicit loading, empty, error, conflict, success, disabled, and focus states. Private pages SHALL be `noindex` and all server reads SHALL be uncached (`no-store`).

#### Scenario: Version conflict occurs in the detail UI
- **WHEN** a mutation returns `INQUIRY_VERSION_CONFLICT`
- **THEN** the UI SHALL state that another person changed the inquiry, SHALL offer an explicit refresh action, and SHALL NOT silently retry the mutation

#### Scenario: Required viewports and themes are verified
- **WHEN** inbox and detail screens are tested at 360, 390, 768, and 1280 pixels (as well as 1056px desktop layout) in light and dark themes
- **THEN** controls, timelines, filters, proportional desktop table/mobile cards, quotation cards, feedback, keyboard navigation, and focus SHALL remain usable without forced equal-width column crushing, container overflow, or cramped sidebar squeezing
