# ADR 0005: Article SEO, Pagination Canonical, and Umami Analytics

- **Status:** Accepted
- **Date:** 2026-12-01
- **Context:** Implementing Phase 2 (`enhance-article-seo-and-lead-cta`) of `docs/seo-content-articles-prd.md` covering GitHub Issues `#6` and `#7`.

## Decisions

1. **Global `Organization` Schema:**
   - Render `organizationJsonLd()` globally in `frontend/src/app/layout.tsx` using `@type: "Organization"` with verified contact numbers, address, and `email: "info@toranjplastic.com"`.
   - `LocalBusiness` is deferred until all Schema.org-required local business fields are verified; `sameAs` is omitted until official social URLs are confirmed.
2. **Article Metadata & Author Attribution:**
   - Article detail pages emit `openGraph.type: "article"`, `dateModified` (mapped from Strapi `updatedAt`), `mainEntityOfPage`, `BreadcrumbList`, and `author: "تیم فنی ترنج پلاستیک"` until the Phase 3 `Author` model is introduced.
3. **Pagination Self-Canonical:**
   - `/articles?page=N` and `/articles/category/<slug>?page=N` (`N > 1`) emit self-canonical URLs. Invalid or out-of-range `page` parameters return `noindex` in metadata and `notFound()` in the route handler.
4. **Privacy-Conscious Umami Analytics:**
   - Umami is loaded optionally via `NEXT_PUBLIC_UMAMI_SCRIPT_URL` and `NEXT_PUBLIC_UMAMI_WEBSITE_ID`.
   - `ArticleLeadCta` fires non-PII events (`placement`, `slug`) via a guarded `trackUmamiEvent` helper that is a safe no-op when Umami is disabled.

## Consequences
- No PII or unverified business claims are emitted or logged.
- Analytics outages or disabled configuration never affect rendering or navigation.
