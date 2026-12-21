# Delta Spec: seo-crawl-hygiene

## ADDED Requirements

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
