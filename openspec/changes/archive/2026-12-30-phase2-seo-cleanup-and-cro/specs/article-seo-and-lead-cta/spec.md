## ADDED Requirements

### Requirement: Context-aware article inquiry routing and detail-card direct contact CTAs
`ArticleLeadCta` SHALL route its primary inquiry button to the matching guided inquiry flow based on `categorySlug` (`polymer-materials` -> `/inquiry/material`, `tech-production` or `mold-design` -> `/inquiry/injection`, otherwise `/inquiry`), and `DetailInquiryCard` SHALL provide direct Sales Phone (`tel:09132075925`) and WhatsApp (`https://wa.me/989132075925`) actions alongside the primary inquiry button.

#### Scenario: Article and catalog detail pages render direct B2B conversion actions
- **WHEN** an article or catalog detail page (`products/[slug]`, `materials/[slug]`, `injection-molding/[slug]`) renders
- **THEN** `ArticleLeadCta` targets `/inquiry/material` for `polymer-materials` articles and `/inquiry/injection` for `tech-production` or `mold-design` articles
- **AND** `DetailInquiryCard` renders the primary inquiry link plus `tel:09132075925` and `https://wa.me/989132075925` without horizontal overflow at 360, 390, 768, or 1280px
