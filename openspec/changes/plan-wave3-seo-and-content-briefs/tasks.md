## 1. OpenSpec Change & Baseline Verification (Category A)

- [x] 1.1 Create isolated OpenSpec change `plan-wave3-seo-and-content-briefs` (`openspec new change`) with `proposal.md`, `design.md`, `specs/wave3-seo-growth-and-briefs/spec.md`, and `tasks.md`, leaving M5's `complete-seo-competitor-analysis-and-audit-docs` and `openspec/specs/*` untouched.

## 2. Keyword Map & Topical Map Synchronization (Category A)

- [x] 2.1 Update `docs/seo/keyword-map.md` preserving M5's header, rows `1–32` `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` markers, and Section 3 verbatim; harmonize shorthand slugs (`pa6-gf30`, `pa66-gf30`, `pp-general-purpose`, `pp-gf30`, `pp-talc`) to canonical `/materials/...` and `/materials/family/...` routes; update `#42` status; add Issue `#25` + 5 new Wave 3 rows with `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner`; document repo-seed vs live-DB status for `/injection-molding/thermostat-housing-405` and `/materials/high-density-polyethylene`.
- [x] 2.2 Update `docs/seo/topical-map-and-briefs.md` to harmonize shorthand slugs on lines `29–34`, sync Clusters `1–6` with closed Issue `#25` and Wave 3, add structured Content Briefs for the 5 new Wave 3 articles (plus cross-reference for `polymer-granule-buying-guide-virgin-recycled-compound`), add the Thin Content Catalog Audit & Owner Spec Checklist (`backend/prisma/migrations/20261011113000_catalog_products/migration.sql`, `frontend/next.config.ts`, `scripts/seed-catalog-data.mjs`), and sync Section 4 (`وضعیت پایش تبدیل`) with `TrackedCatalogButton` and `ArticleLeadCta`.

## 3. Wave 3 Persian RTL Drafts & Strapi Blocks JSON (Category A)

- [x] 3.1 Author 5 complete Persian RTL B2B Markdown articles under `docs/seo/drafts/issue-21-wave3/` (4 Line 1 contract injection molding articles + 1 Line 3 wholesale kitchenware article) strictly grounded in verified repo facts (`injection-molding-landing.ts`, `products-landing.ts`, `jsonld.ts`, `contact/page.tsx`, `material-families.ts`, `catalog-media-provenance.md`), leaving `docs/seo/drafts/issue-25-*` untouched.
- [x] 3.2 Author `docs/seo/drafts/issue-21-wave3/wave3-articles.json`, convert to `docs/seo/drafts/issue-21-wave3/wave3-articles-blocks.json` via `node .agents/skills/toranj-strapi-publishing/scripts/markdown-to-blocks.mjs`, and validate all schema constraints against `cms/src/api/article/content-types/article/schema.json`.

## 4. Frontend Internal Link Mapping & Unit Tests (Category A)

- [x] 4.1 Append the 5 new Wave 3 article slugs to `frontend/src/lib/article-material-links.ts` (preserving lines `1–149` intact) pointing strictly to verified canonical routes.
- [x] 4.2 Create `frontend/src/lib/article-material-links.test.ts` validating that all 26 `BY_SLUG` entries resolve cleanly and target only verified canonical routes with zero shorthand slugs.

## 5. External Data, CMS Publishing, Catalog Specs & Off-Page Actions (Category B — BLOCKED)

- [ ] 5.1 Export GSC `Performance -> Queries & Pages` (`Impressions`, `Clicks`, `CTR`, `Position`) and audit High-Impression / Low-CTR pages for `metaTitle` / `metaDescription` tuning (Issue `#21` Sec 1.1, 1.3). [BLOCKED: No Google Search Console property access, credentials, or CSV export in workspace]
- [ ] 5.2 Export real search volumes from Google Keyword Planner and populate `docs/seo/keyword-map.md` (Issue `#21` Sec 1.2). [BLOCKED: No Google Ads / Keyword Planner access or Persian Iran search volume CSV export in workspace]
- [ ] 5.3 Upload `docs/seo/drafts/issue-25-articles-blocks.json` (3 polymer drafts) and `docs/seo/drafts/issue-21-wave3/wave3-articles-blocks.json` (5 Wave 3 drafts) as Drafts in live Strapi CMS (`cms.toranjplastic.ir`), attach `.webp` cover images, populate Strapi `relatedLinks`, update existing published Wave 1/2 article body links to exact subgrade/service URLs, and publish after editorial approval (Issue `#21` Sec 2, 3.2, 3.3, 4.3). [BLOCKED: `STRAPI_API_TOKEN` is empty, no live Strapi admin session or MCP endpoint is available, no owner-approved `.webp` cover images exist, and no editorial approval to publish]
- [ ] 5.4 Enrich live catalog descriptions and `specifications` tables on `/injection-molding/[slug]`, `/materials/[slug]`, and `/products/[slug]` in production DB `/admin/*` to eliminate thin content (Issue `#21` Sec 3.1). [BLOCKED: No production database `/admin/*` access and no owner-verified dimensions, weights, MOQs, carton counts, or grade CoA datasheets in repo]
- [ ] 5.5 Complete Kahrizak Google Business Profile / Google Maps pin (real photos, hours, `https://toranjplastic.ir`, real customer reviews) and add owner-approved `.webp` factory/machine/mold/material photos (`hasMap` stays omitted in `jsonld.ts`) (Issue `#21` Sec 4.1, 4.3). [BLOCKED: No Google Business Profile owner access, map pin verification, or owner-approved real factory `.webp` photos]
- [ ] 5.6 Register official Toranj Plastic factory profile in Iranian industrial directories (`wikiplast.ir`) (Issue `#21` Sec 4.2). [BLOCKED: Requires owner mobile SMS OTP (`logmob`/`logconf`), unverified establishment `year`, and fee payment]
- [ ] 5.7 Review live Umami conversion analytics (`article_cta_inquiry_click`, `catalog_cta_inquiry_click`, phone/WhatsApp) and optimize CTA copy/placement on high-traffic/low-inquiry pages (Issue `#21` Sec 5.1). [BLOCKED: No live Umami dashboard/API data or GSC traffic report available in workspace]

## 6. Verification & Strict Hold Gate (Category A)

- [x] 6.1 Run `openspec validate plan-wave3-seo-and-content-briefs --strict` and `openspec validate complete-seo-competitor-analysis-and-audit-docs --strict`.
- [x] 6.2 Run `pnpm check:architecture`, `pnpm lint`, `pnpm typecheck`, `VITEST_MAX_WORKERS=1 pnpm -r --workspace-concurrency=1 test`, `pnpm build`, and JSON schema check on `docs/seo/drafts/issue-21-wave3/wave3-articles-blocks.json`.
- [x] 6.3 Verify dirty-tree isolation via `git status --short` and `git diff -- docs/seo/competitor-analysis.md openspec/specs docs/seo/drafts/issue-25-*` and confirm `openspec archive`, `git commit`, and `git push` are NOT run while Category B blockers remain open.
