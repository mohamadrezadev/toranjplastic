# Design: GSC Crawl Hygiene and Injection Pricing Internal Links

## 1. Media `X-Robots-Tag` Headers
- `frontend/src/app/api/cms-media/route.ts`: add `"x-robots-tag": "noindex, nofollow"` to `headers` on `200 OK` responses (both streamed and `sharp`-resized).
- `backend/src/media/public-media.controller.ts`: call `response.setHeader('X-Robots-Tag', 'noindex, nofollow')` in `variant(...)`.

## 2. Internal Links on `/injection-molding`
- In `frontend/src/lib/injection-molding-landing.ts`, export `INJECTION_PRICING_GUIDES` with the three published article paths (`/articles/injection-molding-per-shot-cost-factors`, `/articles/injection-molding-per-shot-pricing-models`, `/articles/injection-molding-cost-factors`) and concise Persian titles.
- In `frontend/src/app/(public)/(content)/injection-molding/page.tsx`, render a compact Astryx `Card` / `HStack` / `Link` list inside the capability section (using `LinkProvider component="a"` / `@astryxdesign/core/Link` so RTL/wrapping matches Astryx across `360`, `390`, `768`, `1280` viewports).

## 3. Test Strategy & Rollback
- Unit test `/api/cms-media` and `PublicMediaController` for `X-Robots-Tag: noindex, nofollow`.
- Assert the new internal links in `frontend/src/app/(public)/(content)/injection-molding/service-pages.test.tsx`.
- Run `openspec validate --strict`, `pnpm check:architecture`, `pnpm lint`, `pnpm typecheck`, and affected Vitest/Jest suites.
- Rollback: Revert the single commit.
