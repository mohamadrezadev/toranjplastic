# Delta Spec: public-seo-rendering

## ADDED Requirements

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
