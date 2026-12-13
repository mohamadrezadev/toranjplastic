# Proposal: SEO Crawl Hygiene — `www` 301 Redirect, `rel="nofollow"` on Private/Search Links, and Catalog Metadata Alignment

## Context & Problem (GitHub Issue #18)

Google Search Console reports three crawl-hygiene and duplication issues on `https://toranjplastic.ir`:

1. **29 URLs reported as `Blocked by robots.txt`:** Public pages, header, footer, and CTA cards link to `/inquiry`, `/inquiry/*`, `/account`, and `/search` without `rel="nofollow"`, encouraging Googlebot to discover and attempt crawling disallowed/non-indexable routes.
2. **Duplicate `www.` host crawling:** URLs such as `https://www.toranjplastic.ir/search` and `https://www.toranjplastic.ir/materials?family=...` are crawled without a permanent `301` redirect to the apex domain `https://toranjplastic.ir`.
3. **Inconsistent filter/pagination signals:** Filtered catalog routes (e.g., `/materials?family=...`, `/products?category=...`, `?q=...`) emit `noindex` alongside `canonical` pointing to the unfiltered collection path, while paginated catalog views (`/products?page=2`, `/materials?page=2`, `/injection-molding?page=2`) do not emit self-canonicals consistent with `/articles?page=2`.

## Proposed Change

1. **Permanent `301` redirect from `www.` to canonical origin in `frontend/next.config.ts`** via a pure, unit-testable `buildCanonicalHostRedirects(env)` helper derived from non-local `NEXT_PUBLIC_SITE_URL` values.
2. **Add `rel="nofollow"` on public links targeting `/inquiry*`, `/account`, and `/search`** across `ActionLink`, `Header`, `MobileNavigation`, `Footer`, `DetailInquiryCard`, `ArticleLeadCta`, and public page CTAs, while keeping `robots.txt` disallows and private `noindex, nofollow` layouts intact.
3. **Align catalog metadata signals:**
   - Omit `alternates.canonical` in `publicContentMetadata` when `noindex: true` to avoid conflicting `noindex` + `canonical` directives.
   - Align `products`, `materials`, and `injection-molding` collection metadata so search/filter queries (`q`, `category`, `family`) are `noindex, follow` without conflicting canonical, and unfiltered pagination (`page > 1`) uses self-canonical `${basePath}?page=${page}`.
4. **Document `NEXT_PUBLIC_SITE_URL`** requirement for canonical redirects in `docs/runbooks/runflare-deployment.md`.

## Out of Scope

- Opening `/admin`, `/auth/`, `/account`, or `/inquiry` to search indexing (strictly prohibited).
- Issue #19 (streaming metadata / `loading.tsx` / `?page=1` pagination link fix).
- Backend or database changes.

## Verification Plan

- Unit tests for `buildCanonicalHostRedirects`, `ActionLink` / `Button` `rel` forwarding, `Header`/`Footer`/`MobileNavigation`/`DetailInquiryCard`/`ArticleLeadCta` `rel="nofollow"`, and catalog metadata (`noindex` without conflicting `canonical`, self-canonical on `?page=2`).
- `pnpm --filter frontend test`, `eslint`, `typecheck`, `pnpm check:architecture`, and `pnpm --filter frontend build`.
- `npx --no-install openspec validate seo-nofollow-www-redirect-and-catalog-signals --strict`.
