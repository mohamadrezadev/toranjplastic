# customer-portal-experience Specification

## Purpose
TBD - created by archiving change redesign-customer-portal-experience. Update Purpose after archive.
## Requirements
### Requirement: Unified private customer workspace
The frontend SHALL present account and inquiry routes within one Persian RTL customer-portal shell containing Toranj identity, account context, navigation to overview, owned requests, and new-request selection, plus a safe logout action. The shell MUST preserve private `noindex` and `no-store` behavior and MUST NOT expose privileged or internal account data.

#### Scenario: Authenticated customer navigates the workspace
- **WHEN** an active customer opens any account or inquiry route
- **THEN** the same portal shell SHALL identify the current account and provide keyboard-operable destinations without duplicating or losing route content

#### Scenario: Unauthenticated visitor opens a portal route
- **WHEN** a visitor without a valid session opens an account or inquiry route
- **THEN** the server SHALL redirect to login without rendering private shell content

### Requirement: Responsive RTL portal composition
The customer portal SHALL use mobile-first responsive composition at 360, 390, 768, and 1280 pixel widths. Content, navigation, cards, filters, fields, actions, and status history MUST preserve RTL reading order, readable labels, minimum touch targets, visible focus, and MUST NOT cause unintended horizontal page scrolling.

#### Scenario: Customer uses a narrow phone
- **WHEN** the portal is rendered at 360 or 390 pixels
- **THEN** navigation and actions SHALL remain reachable, form sections SHALL use a single readable column, and no control or content card SHALL overflow the viewport

#### Scenario: Customer uses tablet or desktop
- **WHEN** the portal is rendered at 768 or 1280 pixels
- **THEN** available width SHALL be used for structured multi-column content without breaking RTL order or producing excessively wide form fields

### Requirement: Structured inquiry forms
Each inquiry form SHALL organize approved inputs into titled semantic sections that separate request context, technical information, quantity/delivery information, and additional explanation as applicable to the selected request type. Required and optional controls SHALL remain accurately labeled, and submission, error, disabled, pending, and attachment-deferral states SHALL remain accessible.

#### Scenario: Customer scans a long technical form
- **WHEN** a customer opens an injection-service or material inquiry form
- **THEN** related controls SHALL appear in distinct fieldsets with legends and predictable keyboard order instead of one undifferentiated input grid

#### Scenario: Customer submits from a narrow viewport
- **WHEN** a customer completes and submits a valid form at 360 pixels
- **THEN** the primary action SHALL remain full-width and usable, pending state SHALL disable repeat submission, and validation feedback SHALL be associated with the form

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

### Requirement: Current design-system token usage
Customer portal styles SHALL use the current Design System v2 token contract for surfaces, borders, text, actions, focus, and status feedback in both light and dark themes. Undefined legacy token names MUST NOT be used.

#### Scenario: Portal theme changes
- **WHEN** the active theme changes between light and dark
- **THEN** portal surfaces, controls, borders, text, actions, and feedback SHALL retain sufficient visual distinction using the shared tokens

### Requirement: Mobile customer portal header and bottom navigation avoid overlap and label clipping
The Customer Portal shell SHALL render its sticky mobile header and fixed bottom navigation bar in Persian RTL without overlapping the brand wordmark or clipping tab labels at widths `360px` and `390px`.

#### Scenario: Admin-capable user views customer portal at 360px
- **WHEN** an authenticated user with `MANAGEMENT_ACCESS` opens `/account` or `/inquiry` at `360x800`
- **THEN** the `ورود به پنل مدیریت` and `خروج امن` actions sit cleanly on their own compact header row without overlapping the `Toranj` brand wordmark
- **AND** no document-level horizontal overflow occurs.

#### Scenario: Customer without management capability views mobile portal
- **WHEN** an authenticated `Customer` without `MANAGEMENT_ACCESS` opens `/account` at `360x800`
- **THEN** the `ورود به پنل مدیریت` link is NOT rendered
- **AND** all four bottom navigation labels (`نمای کلی`, `درخواست‌ها`, `درخواست جدید`, `پروفایل`) render completely unclipped at `360px` and `390px`.

### Requirement: Balanced quick-start overview banner wrapping
On `/account`, the «شروع سریع» hero banner SHALL use clear Persian copy aligned with the approved dashboard prototype (`نوع درخواست را انتخاب کنید و فقط اطلاعاتی را که از آن مطمئن هستید ثبت نمایید.`) with `text-wrap: pretty` and balanced hero spacing so no single-word orphan line break occurs across `360`, `390`, `768`, `1100`, and `1280` pixel widths.

#### Scenario: Customer views quick-start banner across desktop and mobile widths
- **WHEN** an authenticated customer opens `/account` at `360`, `390`, `768`, `1100`, or `1280` pixel widths in light or dark theme
- **THEN** the «شروع سریع» paragraph SHALL NOT break with a single orphan word on its final line and SHALL NOT cause horizontal overflow

### Requirement: Real customer inquiry status summary on overview
On `/account`, when `GET /api/v1/inquiries/summary` resolves with valid owner-scoped counts (`total`, `open`, `quoted`), the overview SHALL render a summary strip displaying `درخواست‌های باز`, `پیشنهاد در انتظار پاسخ`, and `کل درخواست‌ها` using Design System v2 tokens. When the summary endpoint fails or is unavailable, the summary strip SHALL be omitted cleanly without fabricating `0` or sample counts.

#### Scenario: Customer overview loads real summary counters
- **WHEN** an authenticated customer opens `/account` and `GET /api/v1/inquiries/summary` returns `{ total: 3, open: 2, quoted: 1 }`
- **THEN** the overview SHALL display localized Persian counters for `درخواست‌های باز`, `پیشنهاد در انتظار پاسخ`, and `کل درخواست‌ها`

#### Scenario: Customer inquiry summary service fails
- **WHEN** `GET /api/v1/inquiries/summary` rejects or returns an error on `/account`
- **THEN** `/account` SHALL still render its navigation and quick-start banner cleanly and MUST NOT display fabricated fallback `0` counters

