# Design: Phase 2 Technical SEO Cleanup & Lead Conversion Optimization

## Track A (`frontend/next.config.ts`)
- Export `MALFORMED_CRAWL_REDIRECTS` and include it in `redirects()`.

## Track B (`frontend/src/components/content/` & `articles/[slug]/page.tsx`)
- `ArticleLeadCta.tsx`: add optional `categorySlug?: string | null` prop; compute `{ href, label }` via a pure helper `resolveInquiryTarget(categorySlug)`.
- `articles/[slug]/page.tsx`: pass `categorySlug={item.category?.slug}` to `<ArticleLeadCta />`.
- `ContentPage.tsx` (`DetailInquiryCard`): add `Button` links for `tel:09132075925` (with `<DirectionalData>`) and `https://wa.me/989132075925` inside the existing `<HStack gap={3} wrap="wrap">`.
