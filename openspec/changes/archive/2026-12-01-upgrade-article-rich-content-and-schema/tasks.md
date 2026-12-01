# Tasks: Upgrade Article Rich Content and Strapi Schema

- [x] 1. Create `Author` content type (`cms/src/api/author/`) and shared Strapi components (`faq-item`, `reference-item`, `related-link`), and upgrade `cms/src/api/article/content-types/article/schema.json` (`body: blocks`)
- [x] 2. Document Strapi `richtext` -> `blocks` migration & 10-article compatibility in ADR `docs/decisions/0006-strapi-blocks-and-author-schema.md`
- [x] 3. Update `frontend/src/lib/strapi.ts` and `frontend/src/lib/jsonld.ts` for `StrapiBlock[]`, `author`, `technicalReviewer`, `faq`, `references`, `relatedLinks`, `reviewedAt`, and `faqPageJsonLd`
- [x] 4. Implement `StrapiRichContent` (safe Blocks renderer + `ArticleToc` + `ArticleFaq` + `ArticleReferences`) in `frontend/src/components/content/` and integrate into `articles/[slug]/page.tsx`
- [x] 5. Add unit tests in `jsonld.test.ts` and `article-pages.test.tsx` and run `vitest`, `typecheck`, `lint`, and `cms` tests
