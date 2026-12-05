## ADDED Requirements

### Requirement: Articles link internally to relevant polymer family and subgrade pages
Published article detail pages (`/articles/[slug]`) SHALL display contextual internal links to relevant polymer family pillar pages (`/materials/family/<slug>`) and inquiry subgrade pages (`/materials/<slug>`) in Persian RTL.

#### Scenario: Visitor reads a polymer comparison or MFI article
- **WHEN** a visitor opens `/articles/pp-vs-pe-injection-molding` or `/articles/polymer-grade-mfi-guide`
- **THEN** a `مواد اولیه مرتبط با این مقاله` section renders valid internal links to matching `/materials/family/...` and `/materials/...` pages.
