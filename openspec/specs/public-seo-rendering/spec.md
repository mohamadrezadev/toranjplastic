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

### Requirement: Public catalog fetches use bounded server-side revalidation
`frontend/src/lib/public-content.ts` SHALL fetch public `/public/content/*` resources using Next.js time-based revalidation (`next: { revalidate: 60, tags: ["public-content"] }`) rather than `cache: "no-store"`, while preserving abort-signal timeouts, strict payload validation, and honest error/not-found classification.

#### Scenario: Public product collection fetch uses bounded revalidation
- **WHEN** `listProducts(2)` fetches `/public/content/products?page=2&pageSize=12`
- **THEN** `fetch` is called with `next: { revalidate: 60, tags: ["public-content"] }` and an abort signal, and NOT with `cache: "no-store"`

### Requirement: Home page latest articles section does not force per-request dynamic rendering
`LatestArticlesSection` on `/` SHALL cache its 3-article Strapi query (tagged with `strapi-articles`, revalidating every 300 seconds) without calling `connection()`, so initial HTML on `/` is not blocked by an uncached Strapi round-trip on every request while still degrading gracefully to empty when Strapi is unavailable.

#### Scenario: Home page renders latest articles without forcing dynamic connection
- **WHEN** `LatestArticlesSection` executes during a request to `/`
- **THEN** it retrieves the latest 3 Strapi articles through the cached helper (or safely falls back in unit tests) and degrades to `null` if Strapi is unreachable

### Requirement: Public content routes emit bounded public `Cache-Control` while private routes remain uncached
`frontend/next.config.ts` SHALL emit `Cache-Control: public, s-maxage=60, stale-while-revalidate=300` ONLY on an explicit allowlist of public content routes (`/`, `/products`, `/products/:slug*`, `/injection-molding`, `/injection-molding/:slug*`, `/materials`, `/materials/:path*`, `/articles`, `/articles/:path*`, `/about`, `/contact`, `/privacy`, `/terms`). Private, authenticated, inquiry, search, and API routes (`/account`, `/admin`, `/auth`, `/inquiry`, `/api`, `/search`) MUST NOT match any public `Cache-Control` rule and MUST retain `noindex` / `no-store` protections.

#### Scenario: Public catalog route receives bounded public Cache-Control
- **WHEN** `buildPublicCacheHeaders()` rules are inspected for `/`, `/products`, `/injection-molding`, `/materials`, or `/articles`
- **THEN** each route matches a rule setting `Cache-Control: public, s-maxage=60, stale-while-revalidate=300`

#### Scenario: Private and sensitive routes never receive public Cache-Control
- **WHEN** `buildPublicCacheHeaders()` rules are checked against `/account`, `/account/inquiries`, `/admin`, `/admin/products`, `/auth/login`, `/inquiry`, `/inquiry/product`, `/api/revalidate`, and `/search`
- **THEN** none of those paths match any public `Cache-Control` header rule

### Requirement: Collection JSON-LD on Articles Index
The `/articles` page MUST emit valid `BreadcrumbList` and `CollectionPage` JSON-LD structured data alongside the global organization schema, reflecting the Persian RTL page title and description.

#### Scenario: Rendering /articles with valid collection structured data
- **WHEN** a user or search crawler requests `/articles` and the response succeeds (`200 OK`)
- **THEN** the SSR HTML includes `<script type="application/ld+json">` entries for `BreadcrumbList` (`خانه` -> `مقالات`) and `CollectionPage` (`url` pointing to `/articles`).

### Requirement: Product JSON-LD on Material Detail Without Commercial Claims
The `/materials/[slug]` page MUST emit a `Product` JSON-LD structured data block in addition to `BreadcrumbList`, using only verified material attributes (`name`, `description`, `url`, `image`, `category`, `brand`/`manufacturer`, `sku`/`mpn` from grade when present) and MUST NOT emit `offers`, `price`, or live stock claims.

#### Scenario: Rendering /materials/[slug] with non-commercial Product JSON-LD
- **WHEN** a crawler requests `/materials/polypropylene-pp-gf30`
- **THEN** the SSR HTML includes a `Product` JSON-LD object with the material name, description, canonical URL, and verified attributes
- **AND** the JSON-LD object contains no `offers`, `price`, or `availability` fields.

### Requirement: Balanced SEO Meta Lengths Across Core Public Routes
Core public routes (`/articles`, `/about`, `/contact`, `/materials/[slug]`, `/products`, `/injection-molding`) MUST generate Persian `<title>` and `<meta description>` values within standard SERP bounds (descriptions ≤ 160 characters where static or fallback-generated, and enriched beyond minimal stub lengths) without unverified claims.

#### Scenario: Verifying SERP description bounds on /products and /injection-molding
- **WHEN** metadata is generated for `/products` and `/injection-molding`
- **THEN** each `description` is at most 160 characters and accurately describes verified Toranj Plastic capabilities.

#### Scenario: Verifying enriched metadata on /articles, /about, /contact, and /materials/[slug]
- **WHEN** metadata is generated for `/articles`, `/about`, `/contact`, and `/materials/[slug]` (when Strapi/backend `metaDescription` is absent)
- **THEN** each `title` and `description` includes relevant Persian domain keywords (such as دانشنامه تزریق پلاستیک و مواد پلیمری, کارخانه ترنج پلاستیک کهریزک, استعلام و تماس مستقیم واحد فروش, گرانول / استعلام عمده) while staying concise and RTL-clean.

### Requirement: Internal Links from Injection Molding Hub to Per-Shot Pricing Guides
The `/injection-molding` landing page MUST include crawlable Persian RTL internal links to the published per-shot injection molding cost and pricing-model guides so search engines and B2B buyers can navigate directly from the service hub to those guides.

#### Scenario: Rendering /injection-molding with pricing guide links
- **WHEN** `/injection-molding` renders
- **THEN** it includes links to `/articles/injection-molding-per-shot-cost-factors` and `/articles/injection-molding-per-shot-pricing-models` and `/articles/injection-molding-cost-factors` without displaying any unverified price or calculator.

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

### Requirement: Materials hub metadata communicates B2B inquiry value cleanly
The `/materials` hub route MUST emit a Persian `title` and `description` that highlight polymer families (`PP`, `ABS`, `PA6/PA66-GF30`, `POM`, `PC`), bulk and 25kg bag inquiry, and official proforma invoice (`پیش‌فاکتور رسمی`) without guaranteeing live stock, automated pricing, or lead times.

#### Scenario: Materials hub metadata is generated for search engines
- **WHEN** `generateMetadata` runs for `/materials` without search/filter `noindex` params
- **THEN** the returned title targets polymer raw material & injection granule supply (`تأمین مواد اولیه پلیمری و گرانول تزریقی`)
- **AND** the meta description highlights polymer families, 25kg bag / bulk inquiry, and `پیش‌فاکتور رسمی`

### Requirement: Phone links and inquiry form submissions emit PII-free Umami conversion events
Direct phone links (`tel:`) in the public footer and `/contact` page, as well as valid inquiry form submissions in `/inquiry`, MUST emit privacy-safe Umami custom events containing only static non-PII metadata (`placement`, `channel`, or `kind`) and MUST remain safe no-ops when Umami is unavailable or throws.

#### Scenario: User clicks a phone link in the footer or contact page
- **WHEN** a visitor clicks a `tel:` link in `Footer` or `/contact`
- **THEN** `window.umami.track("phone_cta_click", { placement, channel })` is called without any phone number or personal data

#### Scenario: User submits an inquiry form
- **WHEN** a visitor submits a valid form in `InquiryForm`
- **THEN** `window.umami.track("inquiry_form_submit", { kind })` is called without any form values or personal data

### Requirement: IndexNow verification key and automatic public URL notification
The frontend SHALL serve a valid IndexNow verification key file at `/8f3c9d4e7a1b20654c8e9f1a2b3d4e5f.txt` and SHALL submit non-blocking IndexNow notifications to `https://api.indexnow.org/indexnow` for updated public article and category URLs when Strapi triggers `/api/revalidate`.

#### Scenario: IndexNow pings updated public URLs on Strapi revalidation
- **WHEN** `/api/revalidate` receives an authorized Strapi webhook for a published or updated article/category
- **THEN** `submitIndexNow` sends the affected public `https://toranjplastic.ir/...` URLs (excluding `/sitemap.xml` and private routes) along with `key` and `keyLocation` to `https://api.indexnow.org/indexnow`
- **AND** any upstream IndexNow network error or timeout does not cause `/api/revalidate` to fail

### Requirement: CTR-focused catalog metadata and injection pricing internal links
Public catalog hubs (`/products`, `/injection-molding`) and material detail fallback metadata (`/materials/[slug]`) SHALL include accurate, actionable Persian B2B descriptions (mentioning downloadable PDF catalog on `/products` and official proforma inquiry on all three, with zero fabricated prices), and `/injection-molding` SHALL link directly to the published per-shot, part-weight, and cycle-time pricing guides.

#### Scenario: /products and /injection-molding render enriched metadata and pricing guides
- **WHEN** `/products` and `/injection-molding` metadata and pages are rendered
- **THEN** `/products` `metaDescription` mentions the downloadable PDF catalog and official wholesale proforma inquiry
- **AND** `/injection-molding` `INJECTION_PRICING_GUIDES` includes links to per-shot cost factors, pricing models, overall cost factors, part weight/shots-per-kg, and cycle-time/daily-output guides

### Requirement: Official social identity in Organization JSON-LD and Footer
`organizationJsonLd()` SHALL include `sameAs` with `https://www.instagram.com/toranjplasticir`, and the shared public `Footer` SHALL render a visible, accessible link to `https://www.instagram.com/toranjplasticir`.

#### Scenario: Public site renders Instagram entity link
- **WHEN** `organizationJsonLd()` and `Footer` are rendered
- **THEN** `organizationJsonLd().sameAs` contains `https://www.instagram.com/toranjplasticir`
- **AND** `Footer` includes a link to `https://www.instagram.com/toranjplasticir`

