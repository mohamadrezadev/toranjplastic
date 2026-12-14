# Tasks: Enhance Products Wholesale Landing and Catalog SEO Structured Data

## 1. Products Wholesale Landing (`#22`)
- [x] 1.1 Add `"products"` to `CatalogCtaPage` in `frontend/src/lib/analytics.ts`.
- [x] 1.2 Create `frontend/src/lib/products-landing.ts` with verified Persian wholesale highlights (`PRODUCTS_WHOLESALE_HIGHLIGHTS`) and FAQ items (`PRODUCTS_HUB_FAQ`) without unverified price, stock, or delivery claims.
- [x] 1.3 Update `frontend/src/app/(public)/(content)/products/page.tsx` with targeted wholesale `title`/`description`, wholesale cooperation card, `ArticleFaq`, `FAQPage` JSON-LD, `BreadcrumbList` JSON-LD, and `TrackedCatalogButton` (`page="products"`, `rel="nofollow"`).

## 2. Catalog Structured Data & Factory Identity (`#27`)
- [x] 2.1 Update `organizationJsonLd()` in `frontend/src/lib/jsonld.ts` with `"@type": ["Organization", "LocalBusiness"]` and the owner-verified Kahrizak factory street address (without unverified `hasMap`), and add `serviceJsonLd(service)`.
- [x] 2.2 Add `BreadcrumbList` JSON-LD to `frontend/src/app/(public)/(content)/products/[slug]/page.tsx`.
- [x] 2.3 Add `BreadcrumbList` JSON-LD to `frontend/src/app/(public)/(content)/injection-molding/page.tsx`, and add both `BreadcrumbList` and `Service` JSON-LD to `frontend/src/app/(public)/(content)/injection-molding/[slug]/page.tsx`.
- [x] 2.4 Add `BreadcrumbList` and `FAQPage` JSON-LD to `frontend/src/app/(public)/(content)/materials/page.tsx`, and add `BreadcrumbList` JSON-LD to `frontend/src/app/(public)/(content)/materials/family/[slug]/page.tsx` and `frontend/src/app/(public)/(content)/materials/[slug]/page.tsx`.

## 3. Tests & Verification
- [x] 3.1 Update `frontend/src/lib/jsonld.test.ts` to cover `LocalBusiness` + verified Kahrizak address and `serviceJsonLd()`.
- [x] 3.2 Update `product-pages.test.tsx`, `service-pages.test.tsx`, and `material-pages.test.tsx` to verify wholesale landing content, `FAQPage`, `BreadcrumbList`, and `Service` JSON-LD.
- [x] 3.3 Run `pnpm --dir frontend exec vitest run ...`, `pnpm check:architecture`, `pnpm --filter frontend lint`, `pnpm --filter frontend typecheck`, and `pnpm --filter frontend build`, and confirm all checks pass cleanly.
