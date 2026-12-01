# Tasks: Enhance Article SEO, AI Visibility, and Lead CTA

- [x] 1. Update `frontend/src/lib/jsonld.ts` (`email`, `breadcrumbJsonLd`, `articleJsonLd`) and render `organizationJsonLd()` + optional Umami `<Script>` in `frontend/src/app/layout.tsx`
- [x] 2. Update `frontend/src/lib/strapi.ts` (`updatedAt` on `StrapiArticle`) and `frontend/src/lib/content-metadata.ts` (`openGraph.type: "article"`)
- [x] 3. Implement pagination self-canonical and invalid/out-of-range page handling in `articles/page.tsx` and `articles/category/[slug]/page.tsx`
- [x] 4. Add `frontend/public/llms.txt` and update `frontend/src/app/robots.ts` for explicit AI bot rules
- [x] 5. Add `frontend/src/lib/analytics.ts` and `ArticleLeadCta` component, and integrate into `articles/[slug]/page.tsx`
- [x] 6. Update `.env.example` and add ADR `docs/decisions/0005-article-seo-and-umami-analytics.md`
- [x] 7. Update and run frontend tests (`jsonld.test.ts`, `article-pages.test.tsx`) and `pnpm --dir frontend typecheck` / `lint`
