## 1. Structured Data & Favicon Fixes

- [x] 1.1 Update `materialProductJsonLd` in `frontend/src/lib/jsonld.ts` to emit `ItemPage` + `mainEntity` `Thing` without `Product`, `offers`, `price`, or `availability`.
- [x] 1.2 Update `frontend/src/app/(public)/(content)/materials/material-pages.test.tsx` to verify `ItemPage` + `Thing` JSON-LD and absence of `Product` / `offers` / `price` / `availability`.
- [x] 1.3 Move `favicon.ico` to `frontend/public/favicon.ico` and remove conflicting `frontend/src/app/favicon.ico`, `frontend/src/app/icon.png`, and `frontend/src/app/apple-icon.png`.

## 2. Verification

- [x] 2.1 Run `pnpm --filter frontend test` (`62` files, `460` tests passed).
- [x] 2.2 Run `pnpm --filter frontend typecheck` and `pnpm --filter frontend build` (`68/68` pages built cleanly).
- [x] 2.3 Run `pnpm check:architecture` (`325` source files checked, `10/10` architecture tests passed).
