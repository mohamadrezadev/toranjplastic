## MODIFIED Requirements

### Requirement: Responsive RTL Persian user management UI
The frontend SHALL provide `/admin/users` and `/admin/users/[id]` inside the private (`noindex`, `no-store`) admin shell, visible only when `STAFF_MANAGEMENT` is present. Views SHALL support search, role/status filters, pagination, role assignment/revocation (including `CUSTOMER`), status management, role-change history, proportional non-equal 7-column desktop table widths (`1056px` and `1280px`) with `DirectionalData` for LTR mobile/email, mobile card fallback at `<= 48rem`, and loading/empty/error/conflict/forbidden/focus states in light and dark themes without horizontal overflow at 360, 390, 768, 1056, and 1280 pixels.

#### Scenario: Administrator manages users across required viewports
- **WHEN** an active `ADMIN` opens `/admin/users` and `/admin/users/[id]` in light or dark theme at 360, 390, 768, 1056, or 1280 pixels
- **THEN** all content, proportional desktop tables, mobile cards, forms, and role-history entries SHALL render cleanly in Persian RTL with accessible touch targets, non-clipped controls, and zero horizontal overflow
