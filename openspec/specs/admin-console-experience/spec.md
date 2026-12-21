# admin-console-experience Specification

## Purpose
TBD - created by archiving change build-admin-inquiry-operations. Update Purpose after archive.
## Requirements
### Requirement: Shared admin workspace shell
The frontend SHALL render every `/admin` page inside a Persian RTL management shell with a skip link, branded identity, authenticated Admin summary, secure logout, route-aware navigation, and a bounded main-content workspace. The shell MUST preserve server-side Admin authorization and MUST NOT treat hidden navigation as authorization.

#### Scenario: Admin navigates between management areas
- **WHEN** an active Admin opens the dashboard, a CMS route, or an inquiry route
- **THEN** the shared shell SHALL show the same navigation and account context, SHALL mark the current destination, and SHALL render the route content inside the main workspace

#### Scenario: Unauthorized account requests an admin route
- **WHEN** an anonymous or non-Admin account requests any `/admin` route
- **THEN** the existing server-side gate SHALL redirect or deny access before protected page content is rendered

### Requirement: Responsive admin navigation
The admin shell SHALL provide usable navigation without unintended page-level horizontal overflow at 360, 390, 768, and 1280 pixel widths. Desktop SHALL use a persistent sidebar, while smaller layouts SHALL provide a compact navigation surface with keyboard focus, touch-sized destinations, and an active-page indication.

#### Scenario: Admin uses the shell on a narrow viewport
- **WHEN** the admin shell is rendered at 360 or 390 pixels
- **THEN** destinations SHALL remain reachable and readable, any intentional navigation scrolling SHALL be contained within the navigation region, and the document SHALL NOT overflow horizontally

### Requirement: Consistent management page structure
Admin screens SHALL use shared page-heading, breadcrumb, panel, status, action, feedback, and responsive collection patterns so CMS and inquiry areas present a coherent workspace in light and dark themes. Desktop data tables across `/admin` management screens SHALL use proportional (non-equal) column widths suited to each column's content and SHALL NOT overflow horizontally inside their card or container at `1056px` and `1280px`, while keeping `360px`, `390px`, and `768px` views free of unintended document-level horizontal overflow.

#### Scenario: Admin opens a CMS list after the shell change
- **WHEN** an existing content-management route is rendered
- **THEN** its functionality SHALL remain available inside the new shell with consistent spacing, focus presentation, and responsive workspace bounds

#### Scenario: Admin opens management tables on desktop widths
- **WHEN** an authorized staff member opens any management table route at `1056px` or `1280px` in light or dark theme
- **THEN** columns SHALL follow proportional widths instead of forced equal splits and each table SHALL fit within its container (`scrollWidth <= clientWidth`) without horizontal container overflow

### Requirement: Admin dashboard navigation
The `/admin` dashboard SHALL provide real navigation to inquiry operations and all six CMS areas and SHALL NOT show fabricated metrics or commercial data. When the signed-in staff member holds `INQUIRY_OPERATIONS` and `GET /api/v1/admin/inquiries/summary` succeeds, the «کارتابل استعلام‌ها» card on `/admin` SHALL display real localized operational counters (`کل درخواست`, `بدون مسئول`, `ثبت‌شده`). When `INQUIRY_OPERATIONS` is absent or the summary request fails, those badges SHALL be omitted without placeholder counts, prices, capacities, inventory, or delivery claims.

#### Scenario: Dashboard data is unavailable
- **WHEN** no approved operational summary has been loaded
- **THEN** the dashboard SHALL render navigation and explanatory content without placeholder counts, prices, capacities, inventory, or delivery claims

#### Scenario: Staff without inquiry capability views dashboard
- **WHEN** the signed-in staff member lacks `INQUIRY_OPERATIONS` (such as `OPERATOR`)
- **THEN** the dashboard SHALL omit operational inquiry summary badges and render navigation and explanatory content without placeholder counts, prices, capacities, inventory, or delivery claims

#### Scenario: Inquiry-capable staff views dashboard summary counters
- **WHEN** an authenticated `ADMIN` or `SALES` user opens `/admin` and `GET /api/v1/admin/inquiries/summary` returns real counts
- **THEN** the «کارتابل استعلام‌ها» card SHALL display localized counts for `کل درخواست`, `بدون مسئول`, and `ثبت‌شده`

### Requirement: Single viewport vertical scrolling without desktop sidebar overflow
Root layout rules (`html, body`) and the admin shell `.workspace` SHALL use `overflow-x: clip` rather than `overflow-x: hidden` (which turns `body` into a nested `overflow-y: auto` scroll container). On desktop (`>= 64.0625rem`, verified at `1280x800`), the persistent `.sidebar` SHALL size its spacing so all 12 navigation destinations, account card, and logout footer fit without vertical overflow (`scrollHeight <= clientHeight`) while preserving `overflow-y: auto` fallback for ultra-short windows (`< 750px`).

#### Scenario: Admin views dashboard on 1280x800 desktop
- **WHEN** an authenticated `ADMIN` opens `/admin` at `1280x800` in light or dark theme
- **THEN** `body` SHALL NOT create an independent `overflow-y: auto` scroll container alongside `html`, `.sidebar` SHALL satisfy `scrollHeight <= clientHeight`, and no unintended horizontal overflow SHALL occur

