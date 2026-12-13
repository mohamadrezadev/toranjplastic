# Design: Initial HTML SEO Rendering & Clean Pagination (Issue #19)

## 1. Force Blocking `<head>` Metadata (`frontend/next.config.ts`)

Add `htmlLimitedBots: /.*/` to `nextConfig`.

- In Next.js 16, `htmlLimitedBots` controls which User-Agents receive blocking metadata inside `<head>` instead of streaming metadata appended at the end of `<body>`.
- Setting `/.*/` guarantees Googlebot, Google-InspectionTool, Bingbot, AI crawlers, and standard HTTP clients always receive `<title>`, `<meta name="description">`, `<meta name="robots">`, and `<link rel="canonical">` inside the initial `<head>`.

## 2. Eliminate Postponed Loading Shell on Public `(content)` Routes

- Under Next.js 16 with `cacheComponents: true` and `partialPrefetching: true`, `frontend/src/app/(public)/(content)/loading.tsx` wraps every public content page in an automatic route-level `<Suspense>` boundary, causing initial SSR responses to flush the fallback (`در حال دریافت محتوای منتشرشده…`) with `X-Nextjs-Postponed: 1` before dynamic metadata and content resolve.
- Remove `frontend/src/app/(public)/(content)/loading.tsx` so public content pages block for real data and emit complete HTML (`200` with content and metadata, or `404` via `notFound()`).
- If `cacheComponents: true` + `partialPrefetching: true` still produces `X-Nextjs-Postponed: 1` on initial HTTP responses even after removing `loading.tsx`, verify empirically with `next start` + HTTP probe and adjust `next.config.ts` (`cacheComponents` / `partialPrefetching`) if required.
- Update `frontend/src/app/(public)/(content)/error.test.tsx` to drop the import of the removed `./loading` file while preserving all error boundary assertions (`noindex, nofollow`, recovery button).

## 3. Clean Pagination URL (`frontend/src/components/content/ContentPage.tsx`)

Update `Pagination` to build page URLs cleanly:

```ts
const pageHref = (targetPage: number): string => {
  const params = new URLSearchParams(query.replace(/^[?&]/, ""));
  params.delete("page");
  if (targetPage > 1) params.set("page", String(targetPage));
  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
};
```

- When `pageInfo.page === 2`, "صفحه قبل" links to `${basePath}` (or `${basePath}?q=...` without `page=1`).
- When `pageInfo.page > 2`, "صفحه قبل" links to `${basePath}?page=${pageInfo.page - 1}` (preserving non-`page` params).
- "صفحه بعد" continues linking to `${basePath}?page=${pageInfo.page + 1}` (preserving non-`page` params).

## 4. Hero Inquiry `rel="nofollow"` Parity

Add `rel="nofollow"` to the primary inquiry hero `Button` in:
- `frontend/src/app/(public)/(content)/products/[slug]/page.tsx`
- `frontend/src/app/(public)/(content)/materials/[slug]/page.tsx`

## 5. Verification Strategy

Verify directly against a production build (`next start`) backed by the local mock content server (`frontend/e2e/mock-content-server.mjs`) that HTTP responses for dynamic `[slug]` routes contain:
- `<title>` inside `<head>`
- `<meta name="robots"` inside `<head>`
- `<link rel="canonical"` inside `<head>`
- Real record title/content inside the body
- No `در حال دریافت محتوای منتشرشده…` loading shell
