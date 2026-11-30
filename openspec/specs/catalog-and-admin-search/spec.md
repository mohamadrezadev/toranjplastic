# catalog-and-admin-search Specification

## Purpose
TBD - created by archiving change add-account-profile-and-search. Update Purpose after archive.
## Requirements
### Requirement: SEO-safe public content search
Public content endpoints (`/api/v1/public/content/products`, `materials`, `services`, `articles`) MUST accept an optional `q` query parameter (`maxLength: 80`) and filter published items case-insensitively across title/name, summary, and slug. Public collection pages with `q` and `/search` MUST emit `robots: { index: false, follow: true }` with a clean canonical URL, while base collection pages without `q` remain `index: true, follow: true`.

#### Scenario: Public search filters published items and marks query URL noindex
- **WHEN** a visitor searches `?q=پلی` on `/products` or `/search?q=پلی`
- **THEN** only matching published records are returned and metadata sets `robots: { index: false, follow: true }`.

### Requirement: Admin CMS list text search
Admin CMS list endpoints (`products`, `categories`, `services`, `materials`, `articles`, `pages`) and their `/admin/*` pages MUST accept an optional `q` parameter, filter rows case-insensitively, and preserve `q` across pagination links.

#### Scenario: Admin filters products by text query and paginates
- **WHEN** an admin submits `q` in `/admin/products` and navigates to page 2
- **THEN** matching rows are returned and pagination links retain `q`.

