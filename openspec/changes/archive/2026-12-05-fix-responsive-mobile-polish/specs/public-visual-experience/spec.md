## ADDED Requirements

### Requirement: RTL gallery carousels use outward-pointing arrows and mobile detail media hugs image height
Public detail carousels (`DetailHeroMedia`, `InteractiveGallery`) SHALL render explicit outward-pointing SVG chevrons that are immune to Unicode Bidi mirroring in `dir="rtl"`, and `.detailMedia` SHALL avoid rigid tall `min-height` gaps on mobile (`360px`, `390px`).

#### Scenario: Visitor browses multi-image gallery in Persian RTL
- **WHEN** a visitor views a product, service, or material with multiple images at `360`, `390`, `768`, or `1280` px
- **THEN** the inline-start (right) previous button renders a right-pointing SVG chevron and the inline-end (left) next button renders a left-pointing SVG chevron
- **AND** clicking either button cycles through all images cleanly.

#### Scenario: Visitor views landscape article hero image on mobile
- **WHEN** a visitor opens an article detail page at `360x800` or `390x844`
- **THEN** `.detailMedia` uses `min-height: 0` so the landscape cover image renders without excessive empty gray bands above or below.
