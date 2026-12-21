## MODIFIED Requirements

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

## ADDED Requirements

### Requirement: Single viewport vertical scrolling without desktop sidebar overflow
Root layout rules (`html, body`) and the admin shell `.workspace` SHALL use `overflow-x: clip` rather than `overflow-x: hidden` (which turns `body` into a nested `overflow-y: auto` scroll container). On desktop (`>= 64.0625rem`, verified at `1280x800`), the persistent `.sidebar` SHALL size its spacing so all 12 navigation destinations, account card, and logout footer fit without vertical overflow (`scrollHeight <= clientHeight`) while preserving `overflow-y: auto` fallback for ultra-short windows (`< 750px`).

#### Scenario: Admin views dashboard on 1280x800 desktop
- **WHEN** an authenticated `ADMIN` opens `/admin` at `1280x800` in light or dark theme
- **THEN** `body` SHALL NOT create an independent `overflow-y: auto` scroll container alongside `html`, `.sidebar` SHALL satisfy `scrollHeight <= clientHeight`, and no unintended horizontal overflow SHALL occur
