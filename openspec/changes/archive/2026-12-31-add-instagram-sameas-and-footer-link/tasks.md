## 1. Instagram Entity & Footer Link
- [x] 1.1 Add `sameAs: ["https://www.instagram.com/toranjplasticir"]` to `organizationJsonLd()` in `frontend/src/lib/jsonld.ts`.
- [x] 1.2 Add `@toranjplasticir` link to `frontend/src/components/navigation/Footer.tsx`.

## 2. Verification
- [x] 2.1 Validate OpenSpec change (`openspec validate add-instagram-sameas-and-footer-link --strict`).
- [x] 2.2 Run frontend unit tests, `pnpm check:architecture`, `pnpm --filter frontend lint`, and `pnpm --filter frontend typecheck`.
