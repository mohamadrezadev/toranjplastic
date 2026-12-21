# Tasks: seo-stability-meta-and-jsonld

## 1. Error Cache Safety & Upstream Resilience
- [x] 1.1 Prevent `frontend/next.config.ts` `headers()` from applying `Cache-Control: public` unconditionally to dynamic SSR routes (so `5xx` / `error.tsx` responses never carry `public, s-maxage`), and rely on Next.js Data Cache (`next: { revalidate }`) for `200` responses only.
- [x] 1.2 Add a bounded 1-retry on transient `5xx`/network/timeout errors (never `4xx`) in `frontend/src/lib/strapi.ts` (`fetchFromStrapi`) and `frontend/src/lib/public-content.ts` (`request`).
- [x] 1.3 Update/add unit tests in `frontend/src/lib/security-headers.test.ts` to verify `5xx` cache safety.

## 2. Meta Title & Description Optimization
- [x] 2.1 Optimize `title` and `description` in `frontend/src/app/(public)/(content)/articles/page.tsx`, `about/page.tsx`, `contact/page.tsx`, and `materials/[slug]/page.tsx`.
- [x] 2.2 Shorten `description` to ≤ 160 chars in `frontend/src/app/(public)/(content)/products/page.tsx` and `injection-molding/page.tsx`.
- [x] 2.3 Verify metadata behavior in existing and updated unit tests.

## 3. JSON-LD Completion
- [x] 3.1 Add `collectionPageJsonLd` and `materialProductJsonLd` (strictly without `offers`/`price`/`availability`) in `frontend/src/lib/jsonld.ts`.
- [x] 3.2 Render `BreadcrumbList` + `CollectionPage` JSON-LD in `frontend/src/app/(public)/(content)/articles/page.tsx` and `materialProductJsonLd` in `frontend/src/app/(public)/(content)/materials/[slug]/page.tsx`.
- [x] 3.3 Add unit tests verifying JSON-LD output on `/articles` and `/materials/[slug]`.

## 4. Verification
- [x] 4.1 Run `pnpm --dir frontend typecheck`, `pnpm --dir frontend lint`, targeted Vitest suites (`security-headers`, `articles`, `materials`, `products`, `injection-molding`), and `pnpm check:architecture`.
