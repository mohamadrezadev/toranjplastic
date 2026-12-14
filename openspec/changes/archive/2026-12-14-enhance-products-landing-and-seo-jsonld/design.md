# Design: Products Wholesale Landing and Catalog SEO Structured Data

## Context
Issues `#22` and `#27` address the remaining frontend SEO and structured-data gaps in the public `(content)` route group while strictly adhering to Toranj Plastic v1 rules (`AGENTS.md`): no e-commerce behavior, no unverified prices/stock/lead times, no PII in analytics, and no weakening of `noindex`/`no-store` on private routes.

## Decisions

### 1. Products Wholesale Landing Data (`frontend/src/lib/products-landing.ts`)
- Mirror the pattern established in `frontend/src/lib/injection-molding-landing.ts` (`INJECTION_CAPABILITIES` + `INJECTION_HUB_FAQ`).
- Define `PRODUCTS_WHOLESALE_HIGHLIGHTS` (verified B2B factory-direct ordering workflow: direct factory inquiry, suitable for wholesalers/distributors/retailers, official proforma invoice after review, no middlemen, no unverified prices/stock) and `PRODUCTS_HUB_FAQ` (4–5 concise Persian Q&As).
- Render inside `frontend/src/app/(public)/(content)/products/page.tsx` using Astryx `Section`, `Card`, `VStack`, `Heading`, `List`, `ListItem`, and existing `ArticleFaq` component — keeping the page a Server Component and preserving RTL layout at 360, 390, 768, and 1280px.

### 2. Non-PII Analytics Tracking
- Extend `CatalogCtaPage` in `frontend/src/lib/analytics.ts` from `"injection-molding" | "materials"` to `"injection-molding" | "materials" | "products"`.
- Replace the plain `Button` for the hero inquiry CTA on `/products` with `TrackedCatalogButton` (`eventName="catalog_cta_inquiry_click"`, `page="products"`, `placement="hero"`, `rel="nofollow"`). Only static string identifiers are sent; no query params or user data.

### 3. Structured Data (`frontend/src/lib/jsonld.ts`)
- Reuse existing `breadcrumbJsonLd()` and `serializeJsonLd()` (which escapes `<` as `\u003c` to prevent script-tag injection).
- Add `serviceJsonLd(service: PublicService)` returning Schema.org `Service` (`name`, `description`, `url`, optional `image`, `serviceType`, `areaServed: "IR"`, `provider: organizationJsonLd()`). Omit `offers` because v1 has no automatic pricing.
- Update `organizationJsonLd()` to use `"@type": ["Organization", "LocalBusiness"]` and the owner-verified Kahrizak factory address:
  `تهران، کهریزک، احمدآباد، خیابان باغ، خیابان جهان‌آرا، خیابان سرو، کوچه اقاقیا، پلاک ۲۲`.
- Render `BreadcrumbList` JSON-LD on all 7 public catalog routes (`/products`, `/products/[slug]`, `/injection-molding`, `/injection-molding/[slug]`, `/materials`, `/materials/family/[slug]`, `/materials/[slug]`), `Service` JSON-LD on `/injection-molding/[slug]`, and `FAQPage` JSON-LD on `/products` and `/materials`.

## Security & Privacy Boundaries
- All JSON-LD blocks are serialized through `serializeJsonLd()` to prevent XSS via `</script>`.
- No private routes (`/account`, `/admin`, `/auth`, `/inquiry`) are modified; they remain `noindex` and `no-store`.
- Inquiry CTA links on public pages retain `rel="nofollow"`.
- `TrackedCatalogButton` remains a safe no-op when Umami env vars are unset.

## Unresolved Decisions (Recorded Without Inventing Defaults)
- **Google Maps `hasMap` URL:** Owner confirmed the Kahrizak address is submitted on Google Maps but not yet fully verified. `hasMap` is intentionally omitted until the verified canonical Maps URL is provided.
- **Umami production activation (`#27` section 2):** Code and CSP support are already complete; activating tracking in production requires configuring `NEXT_PUBLIC_UMAMI_SCRIPT_URL` and `NEXT_PUBLIC_UMAMI_WEBSITE_ID` in Runflare once an Umami instance is provisioned.
- **Public `Cache-Control` & live PageSpeed tuning (`#27` section 3):** Requires live TTFB/LCP measurement on `https://toranjplastic.ir` before introducing CDN/proxy cache headers, ensuring zero risk to private route `no-store` guarantees.

## Test Strategy & Rollback
- Unit tests in `frontend/src/lib/jsonld.test.ts` covering `organizationJsonLd()` (`LocalBusiness` + verified address, no `hasMap`), `serviceJsonLd()` (no `offers`), and `breadcrumbJsonLd()`.
- Page render & metadata tests in `product-pages.test.tsx`, `service-pages.test.tsx`, and `material-pages.test.tsx` asserting `BreadcrumbList`, `FAQPage`, `Service` JSON-LD, wholesale metadata, and `rel="nofollow"`.
- Full verification via `pnpm --filter @toranj/frontend test`, `pnpm check`, `pnpm check:architecture`, and production build.
- Rollback: purely additive frontend files and JSON-LD script tags with zero database migrations or API contract changes; cleanly revertible via a single git revert.
