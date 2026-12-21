## ADDED Requirements

### Requirement: Wave 3 keyword map synchronization and canonical slug normalization
`docs/seo/keyword-map.md` SHALL preserve existing M5 (`#26`) zero-fabrication `Blocked` markers in rows `1` through `32` and Section 3 while normalizing all shorthand material slugs to canonical routes defined in `frontend/src/lib/material-families.ts`, syncing Issue `#25` published and drafted polymer articles, adding all five new Wave 3 target articles (four contract injection molding topics and one wholesale kitchenware topic) with `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` in metric cells, and documenting repo-seed versus live-database differences for `/injection-molding/thermostat-housing-405` and `/materials/high-density-polyethylene`.

#### Scenario: Shorthand slugs are replaced with canonical material routes
- **WHEN** a maintainer inspects `docs/seo/keyword-map.md` after Wave 3 synchronization
- **THEN** no shorthand material slug (`pa6-gf30`, `pa66-gf30`, `pp-general-purpose`, `pp-gf30`, `pp-talc`) appears as a target link
- **AND** canonical routes `/materials/polyamide-pa6-gf30`, `/materials/polyamide-pa66-gf30`, `/materials/polypropylene-pp-general-purpose`, `/materials/polypropylene-pp-gf30`, `/materials/polypropylene-pp-talc`, and `/materials/family/acrylonitrile-butadiene-styrene` are referenced instead

#### Scenario: Wave 3 and Issue #25 entries maintain zero-fabrication discipline
- **WHEN** Issue `#25` and Issue `#21` Wave 3 rows are inspected in `docs/seo/keyword-map.md`
- **THEN** rows `1` through `32` and Section 3 remain preserved verbatim and new Wave 3 rows display `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` without guessed search volumes, KD, CPC, impressions, clicks, or CTR

### Requirement: Wave 3 topical map, structured content briefs, thin-content audit, and analytics sync
`docs/seo/topical-map-and-briefs.md` SHALL normalize shorthand slugs in Section 2 to canonical `/materials/...` and `/materials/family/...` paths, synchronize Clusters `1` through `6` with closed Issue `#25` and Wave 3 articles, provide structured content briefs (`slug`, Strapi category, primary keyword, search intent, 10-line question, `H2`/`H3` outline, FAQ, and canonical internal links) for the five new Wave 3 articles, include a Thin Content Catalog Audit & Owner Spec Checklist referencing `backend/prisma/migrations/20261011113000_catalog_products/migration.sql`, `frontend/next.config.ts`, and `scripts/seed-catalog-data.mjs` without altering `migration.sql`, and update Section 4 (وضعیت پایش تبدیل) to reflect implemented `TrackedCatalogButton` and `ArticleLeadCta` Umami tracking while marking live Umami data analysis `Blocked`.

#### Scenario: Catalog thin-content audit preserves migration integrity
- **WHEN** a maintainer inspects the Thin Content Catalog Audit & Owner Spec Checklist in `docs/seo/topical-map-and-briefs.md`
- **THEN** the audit documents all 9 seeded `Product` rows with `'[]'::jsonb` `specifications` (including the 6 moved via 301 redirect in `frontend/next.config.ts` to `/injection-molding/<slug>`) and the 3 seeded materials / 1 seeded service in `scripts/seed-catalog-data.mjs`
- **AND** `backend/prisma/migrations/20261011113000_catalog_products/migration.sql` remains unmodified and no unverified product specifications are invented

### Requirement: Repo-grounded Wave 3 Persian RTL drafts and Strapi v5 Blocks JSON
The repository SHALL store five complete Persian RTL B2B article drafts under `docs/seo/drafts/issue-21-wave3/` (four Line 1 contract injection molding articles and one Line 3 wholesale kitchenware article) as Markdown files, `wave3-articles.json`, and Strapi v5 Blocks JSON `wave3-articles-blocks.json` converted via `.agents/skills/toranj-strapi-publishing/scripts/markdown-to-blocks.mjs`, conforming to `cms/src/api/article/content-types/article/schema.json` constraints (`title <= 200`, `primaryKeyword <= 160`, `seo.metaTitle <= 160`, `seo.metaDescription <= 320`, `canonicalURL` starting with `https://toranjplastic.ir/articles/`, valid `bodyBlocks`, 3–4 `faq` items, `references`, `relatedLinks`, `tags`, and `image_alt`) without modifying `docs/seo/drafts/issue-25-*` and without fabricating prices, MOQs, carton counts, lead times, capacities outside 80–450 tons / 5–1500 g, or food-grade certificate numbers.

#### Scenario: Strapi Blocks JSON passes schema and factual constraints
- **WHEN** `docs/seo/drafts/issue-21-wave3/wave3-articles-blocks.json` is generated via `markdown-to-blocks.mjs` and validated against `cms/src/api/article/content-types/article/schema.json`
- **THEN** all 5 articles contain valid `bodyBlocks` arrays, `seo` lengths within limits, canonical URLs under `https://toranjplastic.ir/articles/`, canonical in-body links, and only repo-verified Toranj Plastic capabilities, address, hours, and contact channels

### Requirement: Canonical frontend article internal link mapping and unit test verification
`frontend/src/lib/article-material-links.ts` SHALL preserve all 21 existing `BY_SLUG` entries (lines `1` through `149`) and map all five new Wave 3 article slugs to verified canonical routes (`/injection-molding`, `/inquiry/injection`, `/materials`, `/materials/family/*`, `/materials/*`, `/products`, `/products/*`, `/inquiry/product`), verified by unit tests in `frontend/src/lib/article-material-links.test.ts` ensuring every `BY_SLUG` entry resolves cleanly without shorthand or invalid slugs.

#### Scenario: Every Wave 3 and existing article slug resolves to canonical targets
- **WHEN** `frontend/src/lib/article-material-links.test.ts` executes in Vitest
- **THEN** `getRelatedMaterialsForArticle` returns dedicated non-fallback link lists for all 26 `BY_SLUG` entries (21 existing plus 5 Wave 3 slugs)
- **AND** every link `path` starts with a verified canonical route prefix and contains no shorthand slugs (`/materials/pa6-gf30`, `/materials/pp-gf30`, `/materials/pp-talc`, `/materials/pp-general-purpose`, `/materials/pa6`, `/materials/pa66`, `/materials/pom-h`, `/materials/pom-c`)

### Requirement: OpenSpec hold gate while external Issue #21 blockers remain open
While Category B prerequisites for Issue `#21` (GSC `Performance -> Queries & Pages` export, Google Keyword Planner volumes, live Strapi CMS draft upload/publishing and `.webp` cover images, production catalog `specifications` enrichment, Kahrizak Google Business Profile/Maps completion and factory `.webp` photos, `wikiplast.ir` registration, and live Umami conversion data review) remain unavailable, `openspec/changes/plan-wave3-seo-and-content-briefs/tasks.md` SHALL keep those tasks unchecked with `[BLOCKED: ...]` annotations and `openspec archive`, `git commit`, and `git push` SHALL NOT be executed.

#### Scenario: Category A completes while Category B remains blocked
- **WHEN** all Category A documentation, draft generation, internal link mapping, strict OpenSpec validation, architecture, lint, typecheck, test, and build checks pass while external credentials, exports, and assets remain absent
- **THEN** `tasks.md` marks only verified Category A items `[x]` and preserves `[ ] ... [BLOCKED: ...]` for all Category B items
- **AND** the OpenSpec change remains unarchived and uncommitted
