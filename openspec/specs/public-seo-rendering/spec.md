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
The `/injection-molding` and `/materials` collection routes SHALL expose targeted Persian default titles, H1 headings, and meta descriptions for contract injection molding (`تزریق پلاستیک اجرتی و کارمزدی`, `قالب مشتری`, `کهریزک`, `۸۰ تا ۴۵۰ تن`) and polymer raw material supply (`تأمین مواد اولیه پلیمری و گرانول تزریقی`), and `/injection-molding` SHALL render valid `FAQPage` JSON-LD matching its visible FAQ items.

#### Scenario: Injection molding metadata and FAQPage JSON-LD
- **WHEN** metadata and HTML are generated for `/injection-molding` without a CMS banner override
- **THEN** the metadata title includes `تزریق پلاستیک اجرتی` or `کارمزدی`, the description references verified capabilities (`کهریزک` and `۸۰ تا ۴۵۰ تن`), and the page includes a `script[type="application/ld+json"]` block with `"@type": "FAQPage"` matching the visible FAQ questions

#### Scenario: Materials metadata targets polymer supply and granules
- **WHEN** metadata and HTML are generated for `/materials` without a CMS banner override
- **THEN** the metadata title and default `H1` read `تأمین مواد اولیه پلیمری و گرانول تزریقی` and the lead description mentions inquiry-based supply without implying guaranteed stock or price

