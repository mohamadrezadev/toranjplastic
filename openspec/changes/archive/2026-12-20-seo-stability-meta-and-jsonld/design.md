# Design: SEO Stability, Meta Optimization, and JSON-LD Completion

## 1. Root Cause & Caching Boundary
Currently, `frontend/next.config.ts` attaches `Cache-Control: public, s-maxage=60, stale-while-revalidate=300` via `headers()` for `PUBLIC_CACHEABLE_ROUTE_SOURCES`. In Next.js, static `headers()` rules in `next.config.ts` apply strictly by URL path regardless of HTTP status code—meaning if `/articles` throws a transient upstream error and renders `(public)/(content)/error.tsx` (status `500` + `noindex, nofollow`), Next.js still emits `Cache-Control: public, s-maxage=60...`.

### Design Choice
1. **Do not apply unconditional `Cache-Control: public` via `next.config.ts` `headers()` on dynamic SSR HTML routes.** Instead:
   - Use Next.js App Router ISR (`export const revalidate = 60;` on `/articles`, `/materials`, `/products`, `/injection-molding`, etc. where `instant = false` or `revalidate` is compatible) so Next.js itself caches only `200 OK` responses and automatically emits `Cache-Control: private, no-cache, no-store, max-age=0, must-revalidate` on `500` error responses.
   - Keep `buildPublicCacheHeaders()` exported if referenced by tests, or update `next.config.ts` + `security-headers.test.ts` so `nextConfig.headers()` only applies security headers globally and never stamps `Cache-Control: public` onto `5xx` error pages.
2. **Bounded Retry for Transient Upstream Errors:**
   - In `frontend/src/lib/strapi.ts` (`fetchFromStrapi`) and `frontend/src/lib/public-content.ts` (`request`), add a single bounded retry (1 retry after ~150ms) strictly on `5xx` (`response.status >= 500`) or network/timeout exceptions. Never retry `4xx` (`404`, `400`, etc.).

## 2. Meta Length Optimization
- `/articles`: Enrich title/description with `"دانشنامه تزریق پلاستیک و مواد پلیمری"`.
- `/about`: Enrich fallback/default metadata with `"کارخانه ترنج پلاستیک کهریزک"`.
- `/contact`: Enrich fallback/default metadata with `"استعلام و تماس مستقیم واحد فروش"`.
- `/materials/[slug]`: Enrich fallback `metaDescription` / `summary` suffix when needed with `"گرانول و تأمین مواد اولیه پلیمری | استعلام عمده"` (staying ≤ 160 chars).
- `/products`: Tighten `description` from 192 chars to ≤ 155–160 chars.
- `/injection-molding`: Tighten `description` from 173 chars to ≤ 155–160 chars.

## 3. JSON-LD Additions (`frontend/src/lib/jsonld.ts`)
- Add `collectionPageJsonLd({ name, description, path })` (`@type: "CollectionPage"`) and use it alongside `breadcrumbJsonLd` on `/articles/page.tsx`.
- Add `materialProductJsonLd(material)` (`@type: "Product"`) in `jsonld.ts` and render it on `/materials/[slug]/page.tsx` alongside `breadcrumbJsonLd`. Strictly omit `offers`, `price`, and `availability` per v1 non-ecommerce rules.

## 4. Test Strategy & Rollback
- Unit tests in `frontend/src/lib/security-headers.test.ts`, `frontend/src/lib/jsonld.test.ts` (or existing page tests), `frontend/src/app/(public)/(content)/articles/article-pages.test.tsx`, `frontend/src/app/(public)/(content)/materials/material-pages.test.tsx`, `products/product-pages.test.tsx`, and `injection-molding/service-pages.test.tsx`.
- Verify `pnpm --dir frontend typecheck`, `pnpm --dir frontend lint`, `pnpm --dir frontend test`, and `pnpm check:architecture`.
- Rollback: Revert the single change commit; no database schema or Strapi migration is involved.
