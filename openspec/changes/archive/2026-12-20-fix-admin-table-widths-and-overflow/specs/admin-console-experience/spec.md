## MODIFIED Requirements

### Requirement: Consistent management page structure
Admin screens SHALL use shared page-heading, breadcrumb, panel, status, action, feedback, and responsive collection patterns so CMS and inquiry areas present a coherent workspace in light and dark themes. Desktop data tables across `/admin` management screens SHALL use proportional (non-equal) column widths suited to each column's content and SHALL NOT overflow horizontally inside their card or container at `1056px` and `1280px`, while keeping `360px`, `390px`, and `768px` views free of unintended document-level horizontal overflow.

#### Scenario: Admin opens a CMS list after the shell change
- **WHEN** an existing content-management route is rendered
- **THEN** its functionality SHALL remain available inside the new shell with consistent spacing, focus presentation, and responsive workspace bounds

#### Scenario: Admin opens management tables on desktop widths
- **WHEN** an authorized staff member opens any management table route at `1056px` or `1280px` in light or dark theme
- **THEN** columns SHALL follow proportional widths instead of forced equal splits and each table SHALL fit within its container (`scrollWidth <= clientWidth`) without horizontal container overflow
