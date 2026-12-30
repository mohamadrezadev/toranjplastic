## 1. Curated `llms.txt` & Dynamic `llms-full.txt`
- [x] 1.1 Update `frontend/public/llms.txt` with verified business overview, Plasco PDF catalog link, all 5 polymer families, and link to `/llms-full.txt`.
- [x] 1.2 Create `frontend/src/app/llms-full.txt/route.ts` dynamically listing published products, services, polymer families/materials, and published Strapi articles/categories with graceful fallback.
- [x] 1.3 Add unit tests in `frontend/src/app/llms-full.txt/route.test.ts`.

## 2. Verification
- [x] 2.1 Validate OpenSpec change (`openspec validate enhance-llms-txt-and-ai-discovery --strict`).
- [x] 2.2 Run frontend unit tests, `pnpm check:architecture`, `pnpm --filter frontend lint`, and `pnpm --filter frontend typecheck`.
