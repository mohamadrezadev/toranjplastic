## ADDED Requirements

### Requirement: Material detail structured data complies with non-ecommerce B2B rules
Material detail pages (`/materials/[slug]`) MUST emit valid `ItemPage` JSON-LD with a `Thing` `mainEntity` describing the polymer material without triggering Google `Product` snippet validation errors (`offers`, `review`, `aggregateRating`) and without inventing prices, stock, or offers.

#### Scenario: Material detail page renders valid ItemPage JSON-LD
- **WHEN** a published material detail page is rendered at `/materials/[slug]`
- **THEN** the JSON-LD script emits `"@type": "ItemPage"` with `mainEntity["@type"] === "Thing"`
- **AND** no `"@type": "Product"`, `offers`, `price`, or `availability` fields are emitted

### Requirement: Root layout serves clean non-conflicting favicon links
The public root layout MUST serve `/favicon.ico`, `/icon-192.png`, and `/favicon.svg` from `frontend/public/` without duplicate Next.js App Router icon-convention overrides emitting conflicting query-stringed `<link rel="icon">` tags.

#### Scenario: Public pages emit unified favicon links
- **WHEN** the root HTML document is rendered
- **THEN** `<link rel="icon">` tags reference `/icon-192.png`, `/favicon.ico`, and `/favicon.svg` cleanly from `public/` without `?favicon.*.ico` query strings
