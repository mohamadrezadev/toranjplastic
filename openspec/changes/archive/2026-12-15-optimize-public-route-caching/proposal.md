# Proposal: Optimize Public Route Caching and TTFB

## Why
Live measurements on `https://toranjplastic.ir` (GitHub issue `#27`) show high TTFB on public marketing and catalog routes (`/` at 4.4–11.3s, `/products` at 2.9–8.1s, `/injection-molding` at 4.8s, `/materials` at 3.2s) and `Cache-Control: private, no-cache, no-store, max-age=0, must-revalidate` on every public page. Root cause analysis identified three issues:
1. `frontend/src/lib/public-content.ts` fetches all public catalog endpoints with `cache: "no-store"`, forcing uncached backend round-trips on every page view.
2. `LatestArticlesSection` in `frontend/src/app/(public)/page.tsx` calls `await connection()`, forcing dynamic uncached execution on `/` while `htmlLimitedBots: /.*/` holds the initial HTML until it resolves.
3. `frontend/next.config.ts` does not emit public `Cache-Control` headers for public catalog/article routes, preventing browser or CDN/proxy caching.

## What Changes
- **Server-side fetch revalidation for public catalog content:** Replace `cache: "no-store"` in `frontend/src/lib/public-content.ts` with `next: { revalidate: 60, tags: ["public-content"] }` so public catalog reads are cached server-side for 60 seconds and can be invalidated by tag.
- **Cached home page latest articles section:** Replace `await connection()` in `LatestArticlesSection` (`frontend/src/app/(public)/page.tsx`) with a cached server helper (`"use cache"` with `cacheLife({ revalidate: 300 })` and `cacheTag("strapi-articles")`, gracefully falling back to direct fetch outside a Next.js cache context such as unit tests) so `/` no longer blocks every request on Strapi while still updating via `/api/revalidate`.
- **Public-only `Cache-Control` response headers:** Export `buildPublicCacheHeaders()` in `frontend/next.config.ts` and attach `Cache-Control: public, s-maxage=60, stale-while-revalidate=300` strictly to explicitly enumerated public content routes (`/`, `/products`, `/products/:slug*`, `/injection-molding`, `/injection-molding/:slug*`, `/materials`, `/materials/:path*`, `/articles`, `/articles/:path*`, `/about`, `/contact`, `/privacy`, `/terms`).

## Capabilities

### Modified Capabilities
- `public-seo-rendering`: Add requirements for bounded server-side caching and public `Cache-Control` headers on public catalog/editorial routes while strictly preserving `no-store` and `noindex` isolation on private routes.

## Non-Goals
- No caching of any private, authenticated, or user-specific route (`/account`, `/admin`, `/auth`, `/inquiry`, `/api`, `/search`).
- No backend API or database schema changes.
- No changes to e-commerce restrictions, `robots.txt`, or `rel="nofollow"` rules.

## Impact
- `frontend/src/lib/public-content.ts` and `frontend/src/lib/public-content.test.ts`
- `frontend/src/app/(public)/page.tsx` and `frontend/src/app/(public)/page.test.tsx`
- `frontend/next.config.ts` and `frontend/src/lib/security-headers.test.ts`
