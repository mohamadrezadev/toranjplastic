# article-seo-and-lead-cta Specification

## Purpose
TBD - created by archiving change enhance-article-seo-and-lead-cta. Update Purpose after archive.
## Requirements
### Requirement: Global Organization JSON-LD
The root layout SHALL render a valid Schema.org `Organization` JSON-LD block containing verified Toranj Plastic identity, address, `email: "info@toranjplastic.com"`, and verified contact points, without guessing `sameAs` social links.

#### Scenario: Root layout emits Organization JSON-LD
- **WHEN** `organizationJsonLd()` is serialized in `frontend/src/app/layout.tsx`
- **THEN** it has `@type: "Organization"`, `email: "info@toranjplastic.com"`, the verified phone numbers and address, and no unverified `sameAs` URLs

### Requirement: Article Open Graph and structured data
Article detail pages SHALL emit `openGraph.type: "article"` and an `Article` JSON-LD block with `datePublished`, `dateModified`, `mainEntityOfPage`, `author` («تیم فنی ترنج پلاستیک»), and `BreadcrumbList` JSON-LD.

#### Scenario: Article metadata and JSON-LD include article type and modification date
- **WHEN** an article detail page and its metadata are generated for a published Strapi article
- **THEN** `openGraph.type` is `"article"`, `Article` JSON-LD includes `dateModified` and `mainEntityOfPage`, and `BreadcrumbList` JSON-LD matches the rendered breadcrumb trail

### Requirement: Pagination self-canonical and bounds validation
Article index and category pagination pages SHALL emit self-canonical URLs including `?page=N` for `N > 1` and SHALL reject invalid or out-of-range page parameters.

#### Scenario: Valid page 2 emits self-canonical
- **WHEN** `/articles?page=2` or `/articles/category/<slug>?page=2` is requested and `totalPages >= 2`
- **THEN** `generateMetadata` sets `alternates.canonical` to include `?page=2`

#### Scenario: Invalid or out-of-range page returns notFound / noindex
- **WHEN** `?page=0`, `?page=abc`, or `?page=99` (where `totalPages < 99`) is requested
- **THEN** `generateMetadata` returns `robots: { index: false, follow: false }` and the page invokes `notFound()`

### Requirement: AI crawler visibility and llms.txt
`frontend/public/llms.txt` SHALL provide a verified, structured Markdown overview of Toranj Plastic (including key public hubs, the downloadable Plasco PDF catalog `/api/products/catalog.pdf`, the 5 polymer families, verified contact details, and a link to `/llms-full.txt`), `frontend/src/app/llms-full.txt/route.ts` SHALL dynamically serve a complete Markdown index of published products, injection services, polymer materials, and published articles (`text/markdown; charset=utf-8`), and `robots.ts` SHALL explicitly allow `GPTBot`, `OAI-SearchBot`, `PerplexityBot`, `Google-Extended`, and `ClaudeBot` while keeping private routes disallowed.

#### Scenario: Robots configuration allows AI bots and protects private routes
- **WHEN** `robots()` is evaluated
- **THEN** rules include `GPTBot`, `OAI-SearchBot`, `PerplexityBot`, `Google-Extended`, and `ClaudeBot` with `allow: "/"` and `disallow: ["/admin", "/auth/", "/account", "/inquiry"]`

#### Scenario: AI agent fetches /llms.txt and /llms-full.txt
- **WHEN** an AI crawler or user requests `/llms.txt` or `/llms-full.txt`
- **THEN** `/llms.txt` returns verified company facts, core public links (including `/api/products/catalog.pdf` and `/llms-full.txt`), and zero fabricated pricing or inventory claims
- **AND** `/llms-full.txt` returns HTTP `200` (`text/markdown; charset=utf-8`) listing published products, injection services, polymer families/materials, and published Strapi articles cleanly, degrading gracefully to verified static hubs if upstream APIs are unavailable

### Requirement: Privacy-conscious Umami lead CTA tracking
Article detail pages SHALL display an inquiry and contact CTA (`ArticleLeadCta`) that triggers non-PII Umami events when Umami is active and operates without errors when Umami is disabled.

#### Scenario: Clicking CTA when Umami is unavailable does not throw
- **WHEN** a user clicks the inquiry or phone action in `ArticleLeadCta` and `window.umami` is undefined
- **THEN** no runtime error is thrown and navigation proceeds normally

#### Scenario: Clicking CTA when Umami is loaded records non-PII event
- **WHEN** `window.umami.track` is defined and the user clicks the inquiry CTA
- **THEN** `window.umami.track` is called with an event name and non-PII metadata (`placement`, `slug`)

### Requirement: Articles link internally to relevant polymer family and subgrade pages
Published article detail pages (`/articles/[slug]`) SHALL display contextual internal links to relevant polymer family pillar pages (`/materials/family/<slug>`) and inquiry subgrade pages (`/materials/<slug>`) in Persian RTL.

#### Scenario: Visitor reads a polymer comparison or MFI article
- **WHEN** a visitor opens `/articles/pp-vs-pe-injection-molding` or `/articles/polymer-grade-mfi-guide`
- **THEN** a `مواد اولیه مرتبط با این مقاله` section renders valid internal links to matching `/materials/family/...` and `/materials/...` pages.

### Requirement: Context-aware article inquiry routing and detail-card direct contact CTAs
`ArticleLeadCta` SHALL route its primary inquiry button to the matching guided inquiry flow based on `categorySlug` (`polymer-materials` -> `/inquiry/material`, `tech-production` or `mold-design` -> `/inquiry/injection`, otherwise `/inquiry`), and `DetailInquiryCard` SHALL provide direct Sales Phone (`tel:09132075925`) and WhatsApp (`https://wa.me/989132075925`) actions alongside the primary inquiry button.

#### Scenario: Article and catalog detail pages render direct B2B conversion actions
- **WHEN** an article or catalog detail page (`products/[slug]`, `materials/[slug]`, `injection-molding/[slug]`) renders
- **THEN** `ArticleLeadCta` targets `/inquiry/material` for `polymer-materials` articles and `/inquiry/injection` for `tech-production` or `mold-design` articles
- **AND** `DetailInquiryCard` renders the primary inquiry link plus `tel:09132075925` and `https://wa.me/989132075925` without horizontal overflow at 360, 390, 768, or 1280px

