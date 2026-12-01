# ADR 0006: Strapi Blocks (JSON), Author Model, and Article Schema Extensions

- **Status:** Accepted
- **Date:** 2026-12-01
- **Context:** Implementing Phase 3 (`upgrade-article-rich-content-and-schema`) of `docs/seo-content-articles-prd.md`.

## Decisions

1. **Strapi Blocks (`type: "blocks"`) for `Article.body`:**
   - Replaced `richtext` with `blocks` in `cms/src/api/article/content-types/article/schema.json` for structured, XSS-safe rendering and automatic Table of Contents (TOC) extraction.
   - **Migration & 10-Article Compatibility:**
     - Any existing PostgreSQL `articles.body` text values or external import scripts sending plain/Markdown strings must convert paragraphs/headings into Strapi Blocks JSON arrays (`[{ type: "paragraph", children: [{ type: "text", text: "..." }] }]`) prior to or during schema migration.
     - As a zero-downtime safeguard, `frontend/src/lib/strapi.ts` and `StrapiRichContent` accept both `StrapiBlock[]` and legacy `string` values.
2. **Extensible `Author` Content Type (`api::author.author`):**
   - Added `Author` with `name`, `slug`, `roleTitle`, `bio`, `isTechnicalReviewer`, and `isOrganizational`.
   - Phase 1 defaults to the organizational identity «تیم فنی ترنج پلاستیک» when no individual author is linked, while supporting named authors and technical reviewers without future schema changes.
3. **Conditional `FAQPage` and `References`:**
   - `faq` (`shared.faq-item`) and `references` (`shared.reference-item`) are optional repeatable components.
   - `FAQPage` JSON-LD is emitted only when `article.faq` has at least one item and is visibly rendered on the page.
4. **No Redundant Calculated Fields:**
   - Reading time is not stored in Strapi; it can be derived from `body` when needed.

## Consequences
- Frontend renders structured headings (`h2`/`h3`), lists, quotes, code, images, and sanitized links using Astryx primitives with deterministic Persian/Unicode anchor IDs.
- Rollback requires reverting `schema.json` to `richtext` and restoring pre-migration database backup if `body` column type changed in PostgreSQL.
