# Proposal: Add IndexNow Verification & Automatic Bing/ChatGPT Indexing Ping

## Why
`toranjplastic.ir` is now verified in Bing Webmaster Tools (`96` URLs discovered via `sitemap.xml`), which feeds Bing and ChatGPT Search, but IndexNow is not yet enabled. Enabling IndexNow lets Toranj Plastic notify Bing immediately whenever articles or catalog pages are published or updated via Strapi revalidation.

## What Changes
- Host a public IndexNow key verification file at `frontend/public/8f3c9d4e7a1b20654c8e9f1a2b3d4e5f.txt` (matching `https://toranjplastic.ir/8f3c9d4e7a1b20654c8e9f1a2b3d4e5f.txt`).
- Add `frontend/src/lib/indexnow.ts` (`submitIndexNow`) to submit updated public URLs to `https://api.indexnow.org/indexnow` safely with a bounded timeout and fail-open behavior.
- Hook `submitIndexNow` non-blockingly into `frontend/src/app/api/revalidate/route.ts` whenever Strapi publishes or updates public article/category paths.

## Capabilities
- `public-seo-rendering`

## Non-Goals
- Never submit private routes (`/admin`, `/auth`, `/account`, `/inquiry`) or `/sitemap.xml` to IndexNow.
- IndexNow failures must never fail `/api/revalidate` responses.
