# admin-inquiry-operations Delta Specification

## ADDED Requirements

### Requirement: Structured category and item filtering plus tracking-code search
The Admin inquiry inbox (`GET /api/v1/admin/inquiries` and `/admin/inquiries`) SHALL support optional filtering by `categoryId`, `productId`, `materialId`, and `injectionServiceId`, SHALL include `trackingCode` and `categoryName` in Admin inquiry DTOs and list views, and SHALL allow searching by `trackingCode` inside `q`.

#### Scenario: Staff filters admin inbox by product category or searches by trackingCode
- **WHEN** an authorized `ADMIN` or `SALES` account filters `/admin/inquiries` by `categoryId` or searches `q` using a `TRJ-` tracking code
- **THEN** the backend SHALL return matching inquiries in deterministic order and the UI SHALL preserve all filters across pagination links
