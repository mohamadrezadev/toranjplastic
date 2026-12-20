## MODIFIED Requirements

### Requirement: Responsive capability-aware staff workspace
The frontend SHALL provide Persian RTL staff list, create, and detail/edit experiences inside the shared management shell. Navigation and actions SHALL be derived from the authenticated account's returned capabilities for usability, while the backend remains authoritative. The `/admin/staff` desktop table SHALL apply proportional non-equal 6-column widths at `1056px` and `1280px` with `DirectionalData` for LTR mobile numbers and card presentation below `48rem`. Loading, empty, error, success, validation, disabled, forbidden, version-conflict, and focus states SHALL remain usable in light and dark themes without unintended document or container overflow at 360, 390, 768, 1056, and 1280 pixels.

#### Scenario: Administrator manages staff on mobile
- **WHEN** an active `ADMIN` uses the staff list and forms at 360 or 390 pixels
- **THEN** records SHALL use a readable mobile presentation, fields and actions SHALL remain touch-accessible, and no page-level horizontal overflow SHALL occur

#### Scenario: Administrator manages staff table on desktop and tablet
- **WHEN** an active `ADMIN` uses the staff list at 768, 1056, or 1280 pixels
- **THEN** the desktop table (`>= 48rem`) SHALL render proportional 6-column widths with `DirectionalData` mobile numbers and zero container overflow, and `768px` SHALL use the readable card presentation without horizontal overflow

#### Scenario: Sales opens the management shell
- **WHEN** an active `SALES` account opens `/admin`
- **THEN** the shell SHALL expose inquiry navigation, omit staff and CMS navigation, and render no data from forbidden areas

#### Scenario: Operator opens the management shell
- **WHEN** an active `OPERATOR` account opens `/admin`
- **THEN** the shell SHALL expose all six CMS areas, including category management, omit staff and inquiry navigation, and render no data from forbidden areas
