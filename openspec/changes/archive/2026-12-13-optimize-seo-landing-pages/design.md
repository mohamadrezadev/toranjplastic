# Design: Optimize SEO Landing Pages

## Approach

Keep changes strictly inside `frontend/`, reusing existing Astryx components and repo helpers:

1. **Verified injection-molding landing content** (`frontend/src/lib/injection-molding-landing.ts`):
   - Mirror `MATERIAL_HUB_HOW_TO_INQUIRE` and `MATERIAL_HUB_FAQ` in `frontend/src/lib/material-families.ts`.
   - Export `INJECTION_CAPABILITIES` (short verified items: Kahrizak factory, 80–450 ton machines, 5–1500 g shot weight, contract molding with customer mold and customer-supplied or Toranj-supplied polymer, no mold-making, proforma after technical review) and `INJECTION_HUB_FAQ` (5 concise Q&As).
   - Zero invented pricing, stock, lead time, or certification claims.

2. **Structured data & layout**:
   - In `frontend/src/app/(public)/(content)/injection-molding/page.tsx`, reuse `<ArticleFaq items={[...INJECTION_HUB_FAQ]} />` and `<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqPageJsonLd(INJECTION_HUB_FAQ)) }} />` exactly as `materials/family/[slug]/page.tsx` does.
   - Render the capability summary inside a low-elevation Astryx `<Card>` with `<List>`/`<ListItem>` (matching the `/materials` how-to-inquire section).
   - Update metadata title/description on both `/injection-molding` and `/materials`.
   - Keep `bannerPage?.title ?? ...` override support intact so CMS-managed hero text still takes precedence when configured.

3. **PII-free analytics tracking**:
   - Extend `frontend/src/lib/analytics.ts` with `CatalogCtaEventName` and `trackCatalogCtaEvent(eventName, data: { page: "injection-molding" | "materials"; placement: "hero" | "bottom" })`.
   - Keep existing `trackUmamiEvent` signature untouched for article CTAs.
   - Add `frontend/src/components/content/TrackedCatalogButton.tsx` (`"use client"`) wrapping the shared `Button` component so server pages stay Server Components while primary inquiry CTAs emit safe click events.

## Security & Privacy

- Only non-PII static identifiers (`page`, `placement`) are passed to `window.umami.track`.
- Existing `rel="nofollow"` attributes on `/inquiry/*` links remain intact (`seo-crawl-hygiene`).
- `serializeJsonLd` escapes `<` and special characters inside the `FAQPage` JSON-LD script.

## Testing & Verification

- Update `service-pages.test.tsx` to assert targeted `H1`, metadata, verified capabilities, FAQ section, `FAQPage` JSON-LD, tracked CTA link integrity, and zero `jest-axe` violations.
- Update `material-pages.test.tsx` to assert the updated `H1`/title, metadata, and zero `jest-axe` violations.
- Run `vitest` on both test files, then `pnpm check` and `pnpm check:architecture`.

## Rollback

Revert the single frontend commit; no database migration, backend API change, or environment variable is introduced.
