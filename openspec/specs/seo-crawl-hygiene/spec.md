# seo-crawl-hygiene Specification

## Purpose
TBD - created by archiving change seo-nofollow-www-redirect-and-catalog-signals. Update Purpose after archive.
## Requirements
### Requirement: Permanent `301` redirect from `www` host to canonical origin
When `NEXT_PUBLIC_SITE_URL` is configured to a non-local apex HTTP(S) origin (such as `https://toranjplastic.ir`), the Next.js frontend configuration SHALL emit a permanent `301` redirect from `www.<hostname>/:path*` to `<origin>/:path*`, preserving path and query parameters. Localhost, loopback IPs, missing/invalid URLs, and `www.` primary origins MUST NOT generate a redirect loop or affect local development.

#### Scenario: Request arrives on `www.toranjplastic.ir`
- **WHEN** `NEXT_PUBLIC_SITE_URL` is `https://toranjplastic.ir` and a request arrives with host `www.toranjplastic.ir`
- **THEN** Next.js config includes a `301` redirect rule matching `host: www.toranjplastic.ir` and targeting `https://toranjplastic.ir/:path*`

#### Scenario: Local development or missing `NEXT_PUBLIC_SITE_URL`
- **WHEN** `NEXT_PUBLIC_SITE_URL` is unset, invalid, or points to `localhost`/`127.0.0.1`
- **THEN** `buildCanonicalHostRedirects` returns an empty list

### Requirement: `rel="nofollow"` on public links to private and search routes
Public navigation, footer, CTA cards, and landing pages linking to `/inquiry`, `/inquiry/*`, `/account`, or `/search` SHALL render `rel="nofollow"` on those anchor elements. `robots.txt` SHALL continue disallowing `/admin`, `/auth/`, `/account`, and `/inquiry`, and private route layouts MUST remain `noindex, nofollow`.

#### Scenario: Header, mobile drawer, and footer link to private or search routes
- **WHEN** `Header`, `MobileNavigation`, or `Footer` renders links to `/inquiry`, `/account`, or `/search`
- **THEN** each generated anchor element includes `rel="nofollow"`

#### Scenario: Product, material, service, and article inquiry CTAs
- **WHEN** `DetailInquiryCard`, `ArticleLeadCta`, or public landing pages render links to `/inquiry*`
- **THEN** those links include `rel="nofollow"`

### Requirement: Non-conflicting catalog filter and pagination metadata
Public collection pages (`/products`, `/materials`, `/injection-molding`) SHALL omit `alternates.canonical` whenever `noindex` is `true` (active search query `q` or filter parameter `category`/`family`). When unfiltered and paginated (`page > 1`), collection pages SHALL emit a self-referencing canonical `${basePath}?page=${page}` aligned with `/articles`.

#### Scenario: Filtered or searched catalog route
- **WHEN** a visitor or crawler requests `/materials?family=polyamide` or `/products?category=baskets` or `/injection-molding?q=mold`
- **THEN** metadata returns `robots: { index: false, follow: true }` without a conflicting `alternates.canonical`

#### Scenario: Unfiltered paginated catalog route
- **WHEN** a visitor or crawler requests `/products?page=2`, `/materials?page=2`, or `/injection-molding?page=2`
- **THEN** metadata returns `robots: { index: true, follow: true }` and `alternates.canonical` equal to the paginated path

### Requirement: Never Emit Public Cache-Control on Error Responses
Public content routes (`/articles`, `/materials/*`, `/products/*`, `/injection-molding/*`, `/about`, `/contact`) MUST NOT emit `Cache-Control: public` (or `s-maxage`) when rendering `5xx` error responses (`error.tsx`) or `4xx` responses, preventing CDN/proxy caching of `500` + `noindex` pages.

#### Scenario: Transient upstream failure on /articles does not emit public Cache-Control
- **WHEN** `/articles` fails to load upstream data and renders the route error boundary (`500` with `robots: noindex, nofollow`)
- **THEN** the HTTP response headers MUST NOT include `Cache-Control: public` or `s-maxage`
- **AND** private routes (`/account`, `/admin`, `/auth`, `/inquiry`, `/api`, `/search`) continue to emit `no-store` / `noindex`.

### Requirement: Concurrent Upstream Fetch Resilience for Public Catalog and Articles
Server-side `GET` data fetchers for Strapi articles (`fetchFromStrapi`) and backend public content (`public-content.ts`) MUST perform a bounded retry on transient upstream network/timeout/`5xx` failures (never retrying `404` or `4xx`) so concurrent SSR requests to `/articles` and `/materials/*` do not spuriously fail with `500`.

#### Scenario: Transient upstream 503 or timeout recovers on bounded retry
- **WHEN** an SSR `GET` request to Strapi or `/public/content/*` encounters a transient `503` or network timeout on the first attempt and succeeds on retry
- **THEN** the page renders `200 OK` with the expected content instead of falling back to the `500` error boundary.

#### Scenario: 404 Not Found is not retried
- **WHEN** an upstream request returns `404`
- **THEN** the fetcher immediately throws the `not_found` error without retrying so `notFound()` and `noindex` are returned promptly.

### Requirement: Media Endpoints Emit X-Robots-Tag Noindex
Public media proxy and asset endpoints (`/api/cms-media` in `frontend/` and `/api/v1/media/public/:id/:variant` in `backend/`) MUST emit `X-Robots-Tag: noindex, nofollow` on `200 OK` responses so search crawlers can still fetch images for page rendering without indexing media endpoints as standalone pages.

#### Scenario: Fetching /api/cms-media returns X-Robots-Tag noindex
- **WHEN** a client or crawler requests a valid allowlisted image from `/api/cms-media`
- **THEN** the response includes `X-Robots-Tag: noindex, nofollow` alongside `Cache-Control` and `X-Content-Type-Options: nosniff`.

#### Scenario: Fetching backend public media variant returns X-Robots-Tag noindex
- **WHEN** a client or crawler requests `/api/v1/media/public/:id/:variant`
- **THEN** the response includes `X-Robots-Tag: noindex, nofollow`.

### Requirement: Malformed legacy crawl path redirects
The frontend SHALL permanently redirect malformed root crawl paths (`/$` and `/&`) to `/` (`301`) instead of returning `404`.

#### Scenario: Crawler requests malformed /$ or /& path
- **WHEN** a client or crawler requests `/$` or `/&`
- **THEN** Next.js responds with a permanent (`301`) redirect to `/`

