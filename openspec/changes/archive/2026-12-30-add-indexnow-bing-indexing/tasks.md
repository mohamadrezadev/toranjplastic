## 1. IndexNow Implementation
- [x] 1.1 Create IndexNow verification key file `frontend/public/8f3c9d4e7a1b20654c8e9f1a2b3d4e5f.txt`.
- [x] 1.2 Create `frontend/src/lib/indexnow.ts` and unit tests `frontend/src/lib/indexnow.test.ts`.
- [x] 1.3 Trigger non-blocking `submitIndexNow(paths)` in `frontend/src/app/api/revalidate/route.ts`.

## 2. Verification
- [x] 2.1 Validate OpenSpec change (`openspec validate add-indexnow-bing-indexing --strict`).
- [x] 2.2 Run frontend unit tests, `pnpm check:architecture`, `pnpm --filter frontend lint`, and `pnpm --filter frontend typecheck`.
