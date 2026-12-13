# Proposal: Fix Initial HTML SEO Rendering & Remove Duplicate `?page=1` Links (Issue #19)

## Context & Problem

Live inspection of `https://toranjplastic.ir` and Google Search Console (`Duplicate without user-selected canonical`) revealed two technical SEO bugs in `frontend/`:

1. **Missing `<title>`, `<meta name="robots">`, `<link rel="canonical">` and postponed loading shell in initial HTML:**
   - With `cacheComponents: true` and `partialPrefetching: true` enabled in `frontend/next.config.ts` and no `htmlLimitedBots` setting, Next.js streams metadata into the body instead of emitting it inside the initial `<head>`.
   - Combined with `frontend/src/app/(public)/(content)/loading.tsx`, dynamic public routes (`/products/[slug]`, `/materials/[slug]`, `/injection-molding/[slug]`, `/articles/[slug]`, and collection routes) return a postponed loading shell (`X-Nextjs-Postponed: 1`, `در حال دریافت محتوای منتشرشده…`) in the initial HTTP response instead of complete SEO metadata and page content.
2. **Duplicate `?page=1` link in `Pagination`:**
   - In `frontend/src/components/content/ContentPage.tsx`, clicking/crawling "صفحه قبل" on page 2 emits `${basePath}?page=1` instead of `${basePath}` (with any non-page query params preserved), creating duplicate URLs such as `/articles?page=1`.

## Proposed Change

1. Set `htmlLimitedBots: /.*/` in `frontend/next.config.ts` so `<title>`, `<meta name="description">`, `<meta name="robots">`, and `<link rel="canonical">` are always rendered inside the initial `<head>`.
2. Remove the route-group `loading.tsx` Suspense boundary (`frontend/src/app/(public)/(content)/loading.tsx`) or restructure rendering so initial HTTP requests to public `(content)` routes block for real server data and return complete HTML (`200` or `404`) without `X-Nextjs-Postponed: 1` or the loading fallback. Update `error.test.tsx` accordingly if `loading.tsx` is removed.
3. Update `Pagination` in `frontend/src/components/content/ContentPage.tsx` so `page === 2` links "صفحه قبل" to `${basePath}` (preserving non-`page` query parameters without emitting `?page=1`).
4. Add `rel="nofollow"` to the two remaining detail-hero inquiry CTAs (`products/[slug]/page.tsx`, `materials/[slug]/page.tsx`) spotted while inspecting issue #19.
5. Add/update unit tests and verify actual initial HTML output from a local `next start` server against a mock content backend.

## Out of Scope

- Changing backend APIs, database schema, or private/admin routes (`/admin`, `/account`, `/auth`, `/inquiry`).
- Altering public visual design or content copy.

## Verification Plan

- `npx --no-install openspec validate fix-initial-html-seo-and-pagination --strict`
- Frontend unit tests (`ContentPage.test.tsx`, `error.test.tsx`, `product-pages.test.tsx`, `material-pages.test.tsx`, `article-pages.test.tsx`, `service-pages.test.tsx`, `legacy-redirects.test.ts`).
- `eslint`, `typecheck`, `pnpm check:architecture`, and `pnpm --filter frontend build`.
- Real HTTP probe against `next start` verifying `<title>`, `<meta name="robots">`, `<link rel="canonical">`, and real body content in the initial HTML response for `/products/[slug]`, `/materials/[slug]`, and `/articles/[slug]` with both default and `Googlebot` User-Agent headers.
