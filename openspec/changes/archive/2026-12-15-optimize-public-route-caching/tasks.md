# Tasks: Optimize Public Route Caching and TTFB

## 1. Server-Side Caching for Public Data & Home Page
- [x] 1.1 Replace `cache: "no-store"` with `next: { revalidate: 60, tags: ["public-content"] }` in `frontend/src/lib/public-content.ts`.
- [x] 1.2 Remove `await connection()` from `LatestArticlesSection` in `frontend/src/app/(public)/page.tsx` and cache the 3-article fetch with `"use cache"`, `cacheLife({ revalidate: 300 })`, and `cacheTag("strapi-articles")`.

## 2. Public-Only `Cache-Control` Headers
- [x] 2.1 Add `PUBLIC_CACHE_CONTROL` and `buildPublicCacheHeaders()` in `frontend/next.config.ts` covering only the explicit public content route allowlist and register them in `headers()`.

## 3. Tests & Verification
- [x] 3.1 Update `frontend/src/lib/public-content.test.ts` to verify `next: { revalidate: 60, tags: ["public-content"] }`.
- [x] 3.2 Add positive and negative (private route exclusion) tests for `buildPublicCacheHeaders()` in `frontend/src/lib/security-headers.test.ts`.
- [x] 3.3 Run `vitest`, `pnpm check:architecture`, `eslint`, `typecheck`, and `next build` and confirm all pass cleanly.
