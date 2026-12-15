# public-seo-rendering Delta Specification

## ADDED Requirements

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
