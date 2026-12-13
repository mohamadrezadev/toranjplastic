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

