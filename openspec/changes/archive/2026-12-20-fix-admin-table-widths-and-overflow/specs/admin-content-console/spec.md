## MODIFIED Requirements

### Requirement: Admin content tables scroll horizontally on mobile without nested vertical scrollbars
Admin content list tables (`/admin/products`, `/admin/services`, `/admin/materials`, `/admin/categories`, `/admin/articles`, `/admin/pages`, `/admin/media`) SHALL apply proportional column widths so tables fit within `.tableWrap` without horizontal overflow at `1056px` and `1280px` (`table.scrollWidth <= tableWrap.clientWidth`), SHALL isolate LTR `slug` values with `DirectionalData`, and SHALL keep horizontal scrolling contained within `.tableWrap` at `360px` and `390px` without introducing a nested vertical scrollbar or mid-word hard cell clipping.

#### Scenario: Staff views admin content or media list on desktop widths
- **WHEN** an authenticated admin or operator opens `/admin/products`, `/admin/services`, `/admin/materials`, `/admin/categories`, `/admin/articles`, `/admin/pages`, or `/admin/media` at `1056x800` or `1280x800` in light or dark theme
- **THEN** the table SHALL fit inside `.tableWrap` with zero container horizontal overflow (`table.scrollWidth <= tableWrap.clientWidth`)
- **AND** long record names, LTR slugs, and media alt texts SHALL truncate cleanly with `text-overflow: ellipsis` rather than overflowing the container.

#### Scenario: Staff views admin products or services list at 360px
- **WHEN** an authenticated admin opens `/admin/products`, `/admin/services`, `/admin/materials`, `/admin/categories`, `/admin/articles`, `/admin/pages`, or `/admin/media` at `360x800` or `390x844`
- **THEN** `.tableWrap` allows horizontal touch scrolling (`overflow-x: auto`) with no nested vertical scrollbar (`overflow-y: hidden`)
- **AND** long cell titles/slugs truncate cleanly with ellipsis (`text-overflow: ellipsis`) rather than hard clipping.
