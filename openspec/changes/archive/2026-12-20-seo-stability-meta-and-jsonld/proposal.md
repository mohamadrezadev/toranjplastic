# Proposal: SEO Stability, Meta Optimization, and JSON-LD Completion

## Summary
Resolve the four technical SEO and SSR reliability gaps identified in GitHub Issue #33 (`https://toranjplastic.ir`):
1. Eliminate the risk of caching `HTTP 500` + `noindex` error responses with `Cache-Control: public` on `/articles` and harden concurrent SSR data fetching in `/articles` and `/materials/*` against transient upstream errors/timeouts.
2. Optimize `<title>` and `<meta description>` lengths across `/articles`, `/about`, `/contact`, `/materials/[slug]`, `/products`, and `/injection-molding` so search snippets are neither under-described nor truncated (>160 chars) in SERPs.
3. Complete structured data (JSON-LD) by adding `BreadcrumbList` and `CollectionPage` to `/articles` and adding `Product` JSON-LD (strictly without unverified prices, live stock, or offers) to `/materials/[slug]`.

## Affected Capabilities
- `public-seo-rendering`
- `seo-crawl-hygiene`

## Explicit Non-Goals
- No cart, online checkout, live inventory, or automatic pricing (v1 is a corporate catalog and inquiry platform).
- No `offers`, `price`, `availability`, or unverified technical/certificate claims in `Product` JSON-LD or page metadata.
- No relaxation of `noindex` / `no-store` protections on private routes (`/account`, `/admin`, `/auth`, `/inquiry`, `/api`, `/search`).
- No visual redesign or image-proxy performance changes (tracked separately in Issue #29).
