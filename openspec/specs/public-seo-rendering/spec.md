# public-seo-rendering Specification

## Purpose
TBD - created by archiving change fix-initial-html-seo-and-pagination. Update Purpose after archive.
## Requirements
### Requirement: Complete SEO metadata and content in initial HTML for public routes
All public `(content)` routes (including `/products`, `/products/[slug]`, `/materials`, `/materials/[slug]`, `/injection-molding/[slug]`, and `/articles/[slug]`) SHALL return complete `<title>`, `<meta name="robots">`, and `<link rel="canonical">` tags inside `<head>` together with real page content in the initial HTTP HTML response for both standard clients and crawlers such as `Googlebot`.

#### Scenario: Crawler requests a published product or article detail page
- **WHEN** `Googlebot` or a standard HTTP client requests a published `/products/[slug]`, `/materials/[slug]`, or `/articles/[slug]` page
- **THEN** the initial HTML response contains `<title>`, `<meta name="robots">`, and `<link rel="canonical">` inside `<head>` and real record content in the body without a postponed loading fallback

### Requirement: No duplicate `?page=1` pagination links
`Pagination` SHALL never generate a `?page=1` query parameter on the "صفحه قبل" link from page 2. Any non-`page` query parameters (such as `q` or `category`) MUST be preserved.

#### Scenario: User or crawler views page 2 of a collection
- **WHEN** `Pagination` renders for `pageInfo.page === 2` on `/articles` (with or without extra query parameters)
- **THEN** the "صفحه قبل" link points to `/articles` (or `/articles?<other-params>`) without `page=1`

### Requirement: Commercial landing pages expose targeted Persian SEO metadata and FAQ structured data
The `/injection-molding`, `/materials`, and `/products` collection routes SHALL expose targeted Persian default titles, H1 headings, and meta descriptions for contract injection molding (`تزریق پلاستیک اجرتی و کارمزدی`, `قالب مشتری`, `کهریزک`, `۸۰ تا ۴۵۰ تن`), polymer raw material supply (`تأمین مواد اولیه پلیمری و گرانول تزریقی`), and factory-direct wholesale plastic products (`فروش عمده محصولات پلاستیکی مستقیم از کارخانه`), without displaying unverified prices, live inventory, or delivery times. Each of `/injection-molding`, `/materials`, and `/products` SHALL render valid `FAQPage` JSON-LD matching its visible FAQ items, and `/products` SHALL track its primary inquiry CTA with `TrackedCatalogButton` (`page="products"`, `rel="nofollow"`, without PII) while preserving Persian RTL layout across 360, 390, 768, and 1280 viewport widths.

#### Scenario: Injection molding metadata and FAQPage JSON-LD
- **WHEN** metadata and HTML are generated for `/injection-molding` without a CMS banner override
- **THEN** the metadata title includes `تزریق پلاستیک اجرتی` or `کارمزدی`, the description references verified capabilities (`کهریزک` and `۸۰ تا ۴۵۰ تن`), and the page includes a `script[type="application/ld+json"]` block with `"@type": "FAQPage"` matching the visible FAQ questions

#### Scenario: Materials metadata targets polymer supply and granules
- **WHEN** metadata and HTML are generated for `/materials` without a CMS banner override
- **THEN** the metadata title and default `H1` read `تأمین مواد اولیه پلیمری و گرانول تزریقی` and the lead description mentions inquiry-based supply without implying guaranteed stock or price

#### Scenario: Products wholesale landing metadata, FAQPage JSON-LD, and tracked CTA
- **WHEN** metadata and HTML are generated for `/products` without a CMS banner override
- **THEN** the metadata title and description target factory-direct wholesale plastic products without unverified price or stock claims, the page renders a visible wholesale cooperation overview and FAQ section in RTL, includes a `script[type="application/ld+json"]` block with `"@type": "FAQPage"` matching the visible FAQ questions, and renders the inquiry CTA with `rel="nofollow"` and non-PII `catalog_cta_inquiry_click` tracking (`page: "products"`)

#### Scenario: Materials landing renders FAQPage JSON-LD matching visible FAQ
- **WHEN** HTML is generated for `/materials`
- **THEN** the page includes a `script[type="application/ld+json"]` block with `"@type": "FAQPage"` matching `MATERIAL_HUB_FAQ`

### Requirement: Public catalog routes emit `BreadcrumbList` JSON-LD
All public catalog collection and detail routes (`/products`, `/products/[slug]`, `/injection-molding`, `/injection-molding/[slug]`, `/materials`, `/materials/family/[slug]`, and `/materials/[slug]`) SHALL emit a valid `script[type="application/ld+json"]` block with `"@type": "BreadcrumbList"` whose ordered `itemListElement` items match the visible Persian breadcrumb hierarchy and use absolute canonical URLs via `absoluteUrl`.

#### Scenario: Catalog collection and detail routes include BreadcrumbList JSON-LD
- **WHEN** HTML is rendered for `/products`, `/products/[slug]`, `/injection-molding`, `/injection-molding/[slug]`, `/materials`, `/materials/family/[slug]`, or `/materials/[slug]`
- **THEN** the rendered output contains a `script[type="application/ld+json"]` block with `"@type": "BreadcrumbList"` starting with `خانه` (`https://.../`) and ending with the current page label

### Requirement: Injection molding service detail pages emit `Service` JSON-LD
`/injection-molding/[slug]` SHALL emit a valid `script[type="application/ld+json"]` block with `"@type": "Service"` containing the service name, summary/metaDescription, canonical URL, optional images, `areaServed: "IR"`, and `provider` linked to `organizationJsonLd()`, without any unverified price (`offers`), capacity, or lead-time claims.

#### Scenario: Published service detail page renders Service JSON-LD
- **WHEN** HTML is rendered for a published `/injection-molding/[slug]` route
- **THEN** the output includes a `script[type="application/ld+json"]` block with `"@type": "Service"`, `provider` referencing Toranj Plastic organization identity, and no `offers` or unverified pricing fields

### Requirement: Organization structured data includes LocalBusiness type and verified Kahrizak factory address
`organizationJsonLd()` SHALL declare `"@type": ["Organization", "LocalBusiness"]` and expose the owner-verified Kahrizak factory `streetAddress` (`تهران، کهریزک، احمدآباد، خیابان باغ، خیابان جهان‌آرا، خیابان سرو، کوچه اقاقیا، پلاک ۲۲`) without adding unverified `hasMap` or `sameAs` URLs.

#### Scenario: Root organization JSON-LD reflects verified factory address
- **WHEN** `organizationJsonLd()` is serialized
- **THEN** `"@type"` includes both `"Organization"` and `"LocalBusiness"`, `address.streetAddress` matches the owner-verified Kahrizak address, and `hasMap` is omitted until the Google Maps pin is verified

