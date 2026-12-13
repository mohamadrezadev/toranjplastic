## ADDED Requirements

### Requirement: Injection molding landing page communicates verified capabilities and FAQ
The `/injection-molding` landing page SHALL present Toranj Plastic's verified contract injection molding capabilities (location in Kahrizak, 80–450 ton machines, 5–1500 g part weight, customer-provided mold with customer-supplied or Toranj-supplied polymer, no mold-making, and inquiry-based proforma quoting) alongside an accessible Persian RTL FAQ section at widths 360, 390, 768, and 1280.

#### Scenario: Empty or populated catalog still shows capabilities and FAQ
- **WHEN** a visitor loads `/injection-molding` with either zero published services or published service cards
- **THEN** the page displays the verified contract injection capability summary and the FAQ section using shared Astryx components in RTL order
- **AND** no unverified price, live inventory, lead time, or mold-making claim appears

### Requirement: Landing page inquiry CTAs emit PII-free Umami events safely
Primary inquiry CTAs on `/injection-molding` and `/materials` SHALL emit privacy-conscious Umami events (`catalog_cta_inquiry_click`, `catalog_cta_phone_click`, or `catalog_cta_whatsapp_click`) containing only non-PII `page` and `placement` metadata, and MUST remain a safe no-op when Umami is unavailable or throws.

#### Scenario: Umami absent or throwing does not block navigation
- **WHEN** a visitor clicks the primary `/inquiry/injection` or `/inquiry/material` CTA while `window.umami` is undefined or throws an error
- **THEN** the click does not throw an uncaught exception and the anchor link keeps its valid `href` and `rel="nofollow"`

#### Scenario: Umami present receives PII-free payload
- **WHEN** a visitor clicks the primary inquiry CTA on `/injection-molding` or `/materials` with `window.umami.track` defined
- **THEN** `track` is called with `catalog_cta_inquiry_click` and `{ page, placement }` only, with no phone numbers, emails, names, or query secrets
