## ADDED Requirements

### Requirement: CTR-focused catalog metadata and injection pricing internal links
Public catalog hubs (`/products`, `/injection-molding`) and material detail fallback metadata (`/materials/[slug]`) SHALL include accurate, actionable Persian B2B descriptions (mentioning downloadable PDF catalog on `/products` and official proforma inquiry on all three, with zero fabricated prices), and `/injection-molding` SHALL link directly to the published per-shot, part-weight, and cycle-time pricing guides.

#### Scenario: /products and /injection-molding render enriched metadata and pricing guides
- **WHEN** `/products` and `/injection-molding` metadata and pages are rendered
- **THEN** `/products` `metaDescription` mentions the downloadable PDF catalog and official wholesale proforma inquiry
- **AND** `/injection-molding` `INJECTION_PRICING_GUIDES` includes links to per-shot cost factors, pricing models, overall cost factors, part weight/shots-per-kg, and cycle-time/daily-output guides
