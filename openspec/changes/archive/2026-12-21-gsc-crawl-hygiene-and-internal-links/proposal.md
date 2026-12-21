# Proposal: GSC Crawl Hygiene and Injection Pricing Internal Links

## Why
Google Search Console (`sc-domain:toranjplastic.ir`) revealed 66 `Crawled - currently not indexed` URLs—including `/api/cms-media?url=...` and `api.toranjplastic.ir/api/v1/media/public/.../detail`—and high-impression, zero-click potential on the per-shot injection molding pricing cluster (`/articles/injection-molding-per-shot-cost-factors` with 21 impressions at avg position 50.7, `/articles/injection-molding-cost-factors` with 12 impressions at avg position 70.8).

## What Changes
1. Emit `X-Robots-Tag: noindex, nofollow` on both `frontend/src/app/api/cms-media/route.ts` and `backend/src/media/public-media.controller.ts` so media proxy/asset endpoints remain fetchable for image rendering (`robots.txt` does not block them) while never entering Google's web page index.
2. Add structured internal links from `/injection-molding` (`frontend/src/app/(public)/(content)/injection-molding/page.tsx`) to the published per-shot injection molding pricing and mold-testing guides to pass internal authority to those high-impression articles.

## Affected Capabilities
- `seo-crawl-hygiene`
- `public-seo-rendering`

## Explicit Non-Goals
- No automated per-shot price calculator, fixed price quotes, or unverified lead-time/capacity claims.
- No `Disallow: /api/` in `robots.ts` (blocking `/api/cms-media` in `robots.txt` would prevent Googlebot from rendering article cover images).
