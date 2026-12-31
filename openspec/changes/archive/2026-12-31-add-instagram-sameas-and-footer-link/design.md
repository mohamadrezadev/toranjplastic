# Design: Instagram `sameAs` & Footer Link

- `frontend/src/lib/jsonld.ts`: add `sameAs: ["https://www.instagram.com/toranjplasticir"]` to `organizationJsonLd()`.
- `frontend/src/components/navigation/Footer.tsx`: add `<ContactLink href="https://www.instagram.com/toranjplasticir">@toranjplasticir</ContactLink>` under the contact column.
- Verification: `frontend/src/lib/jsonld.test.ts` (if present) / unit test + `pnpm check:architecture` + `lint` + `typecheck`.
