## MODIFIED Requirements

### Requirement: Legible request tracking surfaces
The portal dashboard, owned-request list, and request detail SHALL use a consistent hierarchy for titles, calls to action, request type, current status, timestamps, submitted data, and status history. On `/account/inquiries/[id]`, the page SHALL export a route-specific `metadata.title` («جزئیات درخواست» resolving to «جزئیات درخواست | ترنج پلاستیک») with `noindex, nofollow` robots directives and `no-store` reads, and «اطلاعات ثبت‌شده» SHALL display all submitted non-null fields (`description`, distinct `partDescription`, `approximateQuantity`, `quantityUnit`, `deliveryCity`, `requestedTiming`, `polymerName`/`materialName`, `grade`, `brand`, `color`, `application`, `specifications`, `moldStatus`, and Persian-labeled `materialRequestKind` and `materialCondition`) in a responsive RTL metadata grid across 360, 390, 768, and 1280 pixel widths. Status treatment SHALL use approved labels and design-system status tokens without implying an unapproved quotation, price, delivery promise, or inventory state.

#### Scenario: Customer views the request list
- **WHEN** owned requests exist
- **THEN** each list item SHALL expose its request identity, approved type/status label, and date as a clearly focusable responsive row or card

#### Scenario: Customer views request detail
- **WHEN** a customer opens an owned request
- **THEN** current status, submitted fields, and customer-visible history SHALL be visually distinct and readable without exposing internal fields

#### Scenario: Customer views request detail with complete submitted fields and specific title
- **WHEN** the authenticated inquiry owner opens `/account/inquiries/[id]` at 360, 390, 768, or 1280 pixels in light or dark theme
- **THEN** the document `<title>` SHALL resolve to «جزئیات درخواست | ترنج پلاستیک» with `meta[name="robots"]` containing `noindex, nofollow`
- **AND** «اطلاعات ثبت‌شده» SHALL render all non-null submitted fields (including `quantityUnit`, `color`, `application`, `specifications`, `moldStatus`, and Persian labels for `materialRequestKind` and `materialCondition`) without horizontal overflow or exposing `InternalNote` or staff-only metadata

#### Scenario: Non-owner customer attempts to view another customer's inquiry detail
- **WHEN** an authenticated customer requests `/account/inquiries/[id]` for an inquiry they do not own
- **THEN** the server SHALL return the ownership-safe not-found screen with `noindex, nofollow` and zero inquiry details
