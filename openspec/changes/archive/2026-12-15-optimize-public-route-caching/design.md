# Design: Optimize Public Route Caching and TTFB

## Context
With `cacheComponents: true` and `htmlLimitedBots: /.*/` enabled in Next.js 16.4.6 (`frontend/next.config.ts`), any uncached fetch (`cache: "no-store"`) or `await connection()` inside a public route forces synchronous per-request rendering and causes Next.js to emit `Cache-Control: private, no-cache, no-store, max-age=0, must-revalidate`. On Runflare, this produced 3–11 second TTFB on `/`, `/products`, `/injection-molding`, and `/materials`.

## Decisions

### 1. Server-side Revalidation for Public Catalog (`frontend/src/lib/public-content.ts`)
- Replace `cache: "no-store"` in `request()` with `next: { revalidate: 60, tags: ["public-content"] }`.
- Keep `signal: AbortSignal.timeout(publicContentTimeoutMs)` and strict runtime type guards (`parser(payload)`) unchanged.
- Why 60 seconds: short enough that CMS/admin catalog updates appear within 1 minute even without manual revalidation, while eliminating repeated backend round-trips under traffic and crawlers.

### 2. Home Page Latest Articles (`frontend/src/app/(public)/page.tsx`)
- Remove `await connection()` from `LatestArticlesSection`.
- Wrap `listStrapiArticles({ pageSize: 3 })` in a dedicated cached helper `getHomeLatestArticles()` using `"use cache"`, `cacheLife({ revalidate: 300 })`, and `cacheTag("strapi-articles")` so it integrates with Next.js 16 Cache Components and existing `/api/revalidate` webhook invalidation.
- In unit test environments where `cacheLife`/`cacheTag` may not run inside a Next.js server request context, wrap `cacheLife`/`cacheTag` safely or let `getHomeLatestArticles` remain cleanly testable.

### 3. Explicit Public Allowlist for `Cache-Control` (`frontend/next.config.ts`)
- Export `PUBLIC_CACHE_CONTROL = "public, s-maxage=60, stale-while-revalidate=300"` and `buildPublicCacheHeaders()` in `frontend/next.config.ts`.
- Use an **explicit allowlist** of public routes — never a wildcard like `/(.*)` — so it is impossible by construction for `/account*`, `/admin*`, `/auth*`, `/inquiry*`, `/api*`, or `/search` to ever receive a public `Cache-Control` header.
- Keep `buildSecurityHeaders()` on `/(.*)` unchanged.

## Security & Privacy Controls
- Private routes (`/account`, `/admin`, `/auth`, `/inquiry`, `/api`) remain strictly excluded from `buildPublicCacheHeaders()` and retain their existing `noindex` and `no-store` behavior.
- No user-specific or session-dependent data is read on any allowlisted public route.
- Unit tests in `frontend/src/lib/security-headers.test.ts` explicitly assert that none of the private/sensitive paths match any `buildPublicCacheHeaders()` rule.

## Verification & Rollback
- Update `frontend/src/lib/public-content.test.ts` to assert `next: { revalidate: 60, tags: ["public-content"] }`.
- Add positive and negative route-matching tests for `buildPublicCacheHeaders()` in `frontend/src/lib/security-headers.test.ts`.
- Run `vitest`, `pnpm check:architecture`, `eslint`, `typecheck`, and `next build` (confirming `/` and catalog routes compile cleanly under `cacheComponents: true`).
- Rollback: revert the single commit; no database, env, or backend changes exist.
