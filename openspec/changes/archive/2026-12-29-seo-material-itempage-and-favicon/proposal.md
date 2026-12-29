# Change: Material Detail ItemPage JSON-LD & Unified Favicon

## Why

Google Search Console flagged `/materials/<slug>` pages with `Product snippets: 1 invalid item detected` because `materialProductJsonLd` emitted `"@type": "Product"` without `offers`, `review`, or `aggregateRating` (all prohibited for non-ecommerce v1 under `AGENTS.md`). Additionally, Next.js App Router icon convention files under `frontend/src/app/` (`favicon.ico`, `icon.png`, `apple-icon.png`) conflicted with `frontend/src/app/layout.tsx` metadata `icons`, emitting duplicate `<link rel="icon">` tags with cache-busted query strings (`?favicon.*.ico`) that delay Google's Favicon crawler.

## What Changes

- Update `materialProductJsonLd` in `frontend/src/lib/jsonld.ts` from `"@type": "Product"` to `"@type": "ItemPage"` with a `mainEntity` `"@type": "Thing"`, preserving material name, summary/description, URL, images, grade identifier, manufacturer, and publisher without introducing offers, pricing, or reviews.
- Update `frontend/src/app/(public)/(content)/materials/material-pages.test.tsx` to assert `ItemPage` + `Thing` JSON-LD and absence of `Product` / `offers` / `price` / `availability`.
- Move `favicon.ico` to `frontend/public/favicon.ico` and remove the conflicting App Router convention files `frontend/src/app/favicon.ico`, `frontend/src/app/icon.png`, and `frontend/src/app/apple-icon.png` so `layout.tsx` serves clean, non-conflicting icon links.

## Impact

- Affected specs: `public-seo-rendering`
- Affected code: `frontend/src/lib/jsonld.ts`, `frontend/src/app/(public)/(content)/materials/material-pages.test.tsx`, `frontend/public/favicon.ico`, `frontend/src/app/{favicon.ico,icon.png,apple-icon.png}`
