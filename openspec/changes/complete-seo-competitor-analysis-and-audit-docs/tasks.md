## 1. OpenSpec Change & Baseline Verification

- [x] 1.1 Create OpenSpec change `complete-seo-competitor-analysis-and-audit-docs` with `proposal.md`, `specs/seo-research-and-audit-docs/spec.md`, `design.md`, and `tasks.md` and verify baseline repo sources (`jsonld.ts`, `contact/page.tsx`, `about/page.tsx`, `products-landing.ts`, `injection-molding-landing.ts`, `material-families.ts`, `catalog-media-provenance.md`).

## 2. Public Competitor Verification & `docs/seo/competitor-analysis.md`

- [x] 2.1 Verify public pages on `2026-12-21` for Line 3 competitors (`homeket.co`, `limonware.com`, `naserplastic.com`), supplementary Line 1/2 competitors (`dspishro.com`, `pouyaplastco.com`, `behzadiplastics.com`, `matinpolyco.com`, `polymaad.com`, and disambiguated `thermopex.co` / `sepanta-co.com` / `wkpl.ir/c1746` / `sepantapolymer.com`), and `wikiplast.ir/register` fields without fabricating metrics.
- [x] 2.2 Update `docs/seo/competitor-analysis.md` to cover all 3 business lines (17 verified entries), add the Line 3 wholesale vs. `/products` comparison matrix, refresh stale Wave 2 notes, and add the repo-verified External Directory & Google Maps Readiness Checklist with execution explicitly marked `Blocked`.

## 3. Keyword Map Zero-Fabrication & External Blockers (`docs/seo/keyword-map.md`)

- [x] 3.1 Update `docs/seo/keyword-map.md` metadata (`2026-12-21`, Issue `#26`), mark all 32 placeholder rows as `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner`, and document the Section 3 Blocked Status & Extraction Protocol without guessed numbers.
- [ ] 3.2 Export real Google Search Console (`Performance -> Queries & Pages`, 28d and 3m) after index stabilization and populate `داده واقعی GSC / ابزار` in `docs/seo/keyword-map.md`. [BLOCKED: No Google Search Console property access, credentials, or CSV/API export exists in this environment]
- [ ] 3.3 Record real search volumes from Google Keyword Planner (without guessing) in `docs/seo/keyword-map.md`. [BLOCKED: No Google Ads / Keyword Planner access or export exists in this environment]
- [ ] 3.4 Audit high-Impression / low-CTR pages from GSC and tune `metaTitle` / `metaDescription` accordingly. [BLOCKED: Depends on real GSC Performance -> Pages export from task 3.2]
- [ ] 3.5 Submit official Toranj Plastic profile on Iranian industrial directories (including `https://wikiplast.ir/register` linking to `https://toranjplastic.ir`) and monitor Kahrizak Google Maps pin photos/reviews. [BLOCKED: Requires owner mobile SMS OTP (`logmob`/`logconf`), unverified establishment `year`, fee payment (`پرداخت و ثبت اطلاعات`), Google Business Profile owner access, and approved factory photos; `hasMap` intentionally remains omitted in `jsonld.ts` until verified]

## 4. Strict Validation & Repo Isolation Checks

- [x] 4.1 Run `openspec validate complete-seo-competitor-analysis-and-audit-docs --strict` and `openspec status --change complete-seo-competitor-analysis-and-audit-docs`.
- [x] 4.2 Run `pnpm check:architecture`, `pnpm lint`, `pnpm typecheck`, and workspace tests (`VITEST_MAX_WORKERS=1 pnpm -r --workspace-concurrency=1 test`), and verify via `git status --short` and `git diff -- docs/seo openspec/specs` that pre-existing dirty files are untouched and no `openspec archive`, `git commit`, or `git push` is executed.
