## ADDED Requirements

### Requirement: Materials catalog supports live family filtering with accurate counters
The `/materials` page SHALL display filter links for all 5 polymer families (`polyamide`, `polyacetal`, `polycarbonate`, `acrylonitrile-butadiene-styrene`, `polypropylene`) alongside an "all families" option, each showing the exact count of currently published materials in that family, in Persian RTL across `360`, `390`, `768`, and `1280` px.

#### Scenario: Visitor filters materials by polymer family
- **WHEN** a visitor opens `/materials?family=polypropylene`
- **THEN** only published materials belonging to the Polypropylene (`PP`) family are rendered
- **AND** the Polypropylene filter displays the exact live count matching the published materials list
- **AND** the filtered route emits `noindex` metadata while `/materials/family/polypropylene` remains the canonical pillar page.
