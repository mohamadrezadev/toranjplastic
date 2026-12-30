## 1. Track A — Technical SEO Redirects
- [x] 1.1 Add `MALFORMED_CRAWL_REDIRECTS` (`/$`, `/&` -> `/`) in `frontend/next.config.ts`.

## 2. Track B — CRO & Lead Funnel
- [x] 2.1 Add category-aware `categorySlug` routing to `ArticleLeadCta` and pass `item.category?.slug` from `articles/[slug]/page.tsx`.
- [x] 2.2 Add Sales Phone and WhatsApp quick-action buttons to `DetailInquiryCard` in `frontend/src/components/content/ContentPage.tsx`.
- [x] 2.3 Add/update unit tests for `ArticleLeadCta` and `next.config` redirects.

## 3. Verification
- [x] 3.1 Validate OpenSpec change (`openspec validate phase2-seo-cleanup-and-cro --strict`).
- [x] 3.2 Run affected frontend tests, `pnpm check:architecture`, `pnpm --filter frontend lint`, `pnpm --filter frontend typecheck`, and `pnpm --filter frontend build`.
