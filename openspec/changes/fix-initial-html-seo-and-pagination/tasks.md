# Tasks: Fix Initial HTML SEO Rendering & Clean Pagination (Issue #19)

- [x] 1. Add `htmlLimitedBots: /.*/` to `frontend/next.config.ts`.
- [x] 2. Remove `frontend/src/app/(public)/(content)/loading.tsx` and update `frontend/src/app/(public)/(content)/error.test.tsx`.
- [x] 3. Update `Pagination` in `frontend/src/components/content/ContentPage.tsx` so page 2 links to `${basePath}` without `?page=1` while preserving other query parameters.
- [x] 4. Add `rel="nofollow"` to inquiry hero Buttons in `products/[slug]/page.tsx` and `materials/[slug]/page.tsx`.
- [x] 5. Add/update unit tests in `ContentPage.test.tsx` (no `?page=1` on page 2, query preservation) and `legacy-redirects.test.ts` (verify `nextConfig.htmlLimitedBots`).
- [x] 6. Run `openspec validate`, frontend `vitest`, `eslint`, `typecheck`, `pnpm check:architecture`, and `pnpm --filter frontend build`.
- [x] 7. Verify real initial HTML output against `next start` + `mock-content-server.mjs` (check `<head>` contains `<title>`, `<meta name="robots">`, `<link rel="canonical">`, real body content, and no loading shell).
