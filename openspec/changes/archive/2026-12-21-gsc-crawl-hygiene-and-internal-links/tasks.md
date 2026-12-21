# Tasks: gsc-crawl-hygiene-and-internal-links

## 1. Media X-Robots-Tag Headers
- [x] 1.1 Add `x-robots-tag: noindex, nofollow` in `frontend/src/app/api/cms-media/route.ts`.
- [x] 1.2 Add `X-Robots-Tag: noindex, nofollow` in `backend/src/media/public-media.controller.ts`.
- [x] 1.3 Add unit tests verifying `X-Robots-Tag: noindex, nofollow` on both media endpoints.

## 2. Internal Links on /injection-molding
- [x] 2.1 Add `INJECTION_PRICING_GUIDES` in `frontend/src/lib/injection-molding-landing.ts` and render crawlable links in `frontend/src/app/(public)/(content)/injection-molding/page.tsx`.
- [x] 2.2 Verify the internal links in `frontend/src/app/(public)/(content)/injection-molding/service-pages.test.tsx`.

## 3. Verification
- [x] 3.1 Run `openspec validate gsc-crawl-hygiene-and-internal-links --strict`, `pnpm check:architecture`, `pnpm lint`, `pnpm typecheck`, and affected backend/frontend tests.
