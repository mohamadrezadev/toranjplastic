# Proposal: Enhance Products Wholesale Landing and Catalog SEO Structured Data

## Why
Following the completion of `#18`, `#19`, and `#20`, `/injection-molding` and `/materials` expose commercial landing copy, FAQ sections, and tracked inquiry CTAs, while `/products` remains a minimal collection view without wholesale factory positioning, FAQ, or `FAQPage` JSON-LD (GitHub issue `#22`). In addition, public catalog routes still lack `BreadcrumbList` JSON-LD, `/injection-molding/[slug]` lacks `Service` JSON-LD, `/materials` renders a visible FAQ without `FAQPage` JSON-LD, and `organizationJsonLd()` still uses a generic `Organization` type with a coarse street address instead of the owner-verified Kahrizak factory address (GitHub issue `#27`).

## What Changes
- **Wholesale products landing (`#22`):**
  - Add verified Persian wholesale B2B overview data and FAQ items in `frontend/src/lib/products-landing.ts`.
  - Upgrade `/products` default `title`, `metaDescription`, and hero/intro content to target factory-direct wholesale plastic products and kitchenware without any unverified price, stock, or delivery claims.
  - Render the wholesale cooperation overview card, `ArticleFaq`, and matching `FAQPage` JSON-LD on `/products`.
  - Extend `CatalogCtaPage` in `frontend/src/lib/analytics.ts` with `"products"` and use `TrackedCatalogButton` (`rel="nofollow"`, no PII) for the hero inquiry CTA on `/products`.
- **Catalog structured data and local factory identity (`#27`):**
  - Add `BreadcrumbList` JSON-LD (`breadcrumbJsonLd`) to `/products`, `/products/[slug]`, `/injection-molding`, `/injection-molding/[slug]`, `/materials`, `/materials/family/[slug]`, and `/materials/[slug]`.
  - Add `serviceJsonLd()` in `frontend/src/lib/jsonld.ts` and render `Service` JSON-LD on `/injection-molding/[slug]` linked to `organizationJsonLd()` without unverified price or capacity claims.
  - Add `FAQPage` JSON-LD to `/materials` matching its existing visible `MATERIAL_HUB_FAQ` items.
  - Enhance `organizationJsonLd()` with `["Organization", "LocalBusiness"]` and the owner-confirmed Kahrizak factory street address (`تهران، کهریزک، احمدآباد، خیابان باغ، خیابان جهان‌آرا، خیابان سرو، کوچه اقاقیا، پلاک ۲۲`).

## Capabilities

### Modified Capabilities
- `public-seo-rendering`: Extend commercial landing page SEO and structured data requirements to cover `/products` wholesale positioning + `FAQPage`, `/materials` `FAQPage`, `BreadcrumbList` across all public catalog routes, `Service` JSON-LD on `/injection-molding/[slug]`, and `LocalBusiness` factory address in `organizationJsonLd()`.

## Non-Goals
- No e-commerce features: no cart, online checkout, live stock counts, or automated price lists on `/products` or any detail page.
- No unverified claims: no `hasMap` URL or `sameAs` links until the Google Maps pin and official social profiles are verified; no invented prices, MOQs, or delivery lead times.
- No changes to private route headers (`noindex`, `no-store`) or backend API contracts.
- Production `Umami` environment configuration on Runflare and live `PageSpeed Insights` / `Cache-Control` tuning remain operational/follow-up items in `#27` and are recorded as open decisions in `design.md`.

## Impact
- `frontend/src/lib/products-landing.ts` (new)
- `frontend/src/lib/analytics.ts`
- `frontend/src/lib/jsonld.ts`
- `frontend/src/app/(public)/(content)/products/page.tsx` and `[slug]/page.tsx`
- `frontend/src/app/(public)/(content)/injection-molding/page.tsx` and `[slug]/page.tsx`
- `frontend/src/app/(public)/(content)/materials/page.tsx`, `family/[slug]/page.tsx`, and `[slug]/page.tsx`
- Unit and page render tests in `frontend/src/lib/jsonld.test.ts`, `product-pages.test.tsx`, `service-pages.test.tsx`, and `material-pages.test.tsx`
