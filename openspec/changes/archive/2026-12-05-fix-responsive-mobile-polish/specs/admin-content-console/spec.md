## ADDED Requirements

### Requirement: Admin content tables scroll horizontally on mobile without nested vertical scrollbars
Admin content list tables (`/admin/products`, `/admin/services`, `/admin/materials`, `/admin/categories`, `/admin/pages`) SHALL keep horizontal scrolling contained within `.tableWrap` at `360px` and `390px` without introducing a nested vertical scrollbar or mid-word hard cell clipping.

#### Scenario: Staff views admin products or services list at 360px
- **WHEN** an authenticated admin opens `/admin/products` or `/admin/services` at `360x800` or `390x844`
- **THEN** `.tableWrap` allows horizontal touch scrolling (`overflow-x: auto`) with no nested vertical scrollbar (`overflow-y: hidden`)
- **AND** long cell titles/slugs truncate cleanly with ellipsis (`text-overflow: ellipsis`) rather than hard clipping.
