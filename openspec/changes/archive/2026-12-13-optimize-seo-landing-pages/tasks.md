## 1. Content & Analytics Helpers

- [x] 1.1 Create `frontend/src/lib/injection-molding-landing.ts` with verified `INJECTION_CAPABILITIES` and `INJECTION_HUB_FAQ` (no unverified prices/capacity/lead-time claims).
- [x] 1.2 Extend `frontend/src/lib/analytics.ts` with PII-free `trackCatalogCtaEvent` while preserving `trackUmamiEvent`.
- [x] 1.3 Add `frontend/src/components/content/TrackedCatalogButton.tsx` and export it from `frontend/src/components/content/index.ts`.

## 2. Landing Pages

- [x] 2.1 Update `frontend/src/app/(public)/(content)/injection-molding/page.tsx` metadata, default hero copy, capability summary card, `<ArticleFaq>`, `FAQPage` JSON-LD, and tracked primary inquiry CTA.
- [x] 2.2 Update `frontend/src/app/(public)/(content)/materials/page.tsx` default metadata title/description, hero title/copy, and tracked primary inquiry CTA.
- [x] 2.3 Verify `frontend/src/app/(public)/(content)/injection-molding/[slug]/page.tsx` metadata fallback behavior (no change needed if already clean).

## 3. Tests & Verification

- [x] 3.1 Update `frontend/src/app/(public)/(content)/injection-molding/service-pages.test.tsx` and `frontend/src/app/(public)/(content)/materials/material-pages.test.tsx` to cover new titles, metadata, capability section, FAQ, `FAQPage` JSON-LD, and tracked CTAs.
- [x] 3.2 Run targeted Vitest suites, `pnpm check`, and `pnpm check:architecture`, and validate OpenSpec change with `openspec validate optimize-seo-landing-pages`.
