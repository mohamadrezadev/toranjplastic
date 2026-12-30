## 1. Metadata & Internal Link Updates
- [x] 1.1 Update `/products` `description` in `frontend/src/app/(public)/(content)/products/page.tsx`.
- [x] 1.2 Update `/materials/[slug]` fallback summary in `frontend/src/app/(public)/(content)/materials/[slug]/page.tsx`.
- [x] 1.3 Update `/injection-molding` `description` and `INJECTION_PRICING_GUIDES` in `frontend/src/lib/injection-molding-landing.ts` and `frontend/src/app/(public)/(content)/injection-molding/page.tsx`.

## 2. Verification
- [x] 2.1 Validate OpenSpec change (`openspec validate optimize-ctr-and-injection-pricing-cluster --strict`).
- [x] 2.2 Run affected frontend tests, `pnpm check:architecture`, `pnpm --filter frontend lint`, and `pnpm --filter frontend typecheck`.
