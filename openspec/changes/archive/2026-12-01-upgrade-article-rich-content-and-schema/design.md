# Design: Upgrade Article Rich Content and Strapi Schema

## Architecture & Boundaries
- **Strapi Schemas (`cms/src/`)**:
  - `cms/src/api/author/` (`schema.json`, `controllers/author.ts`, `routes/author.ts`, `services/author.ts`).
  - `cms/src/components/shared/faq-item.json`, `reference-item.json`, `related-link.json`.
  - `cms/src/api/article/content-types/article/schema.json`: `body` changed to `"type": "blocks"`, plus relations and components.
- **10-Article & DB Compatibility / Migration**:
  - Changing `body` from `richtext` (text) to `blocks` (jsonb) requires converting existing string `body` values into Strapi Blocks paragraph arrays before or during deployment. We provide a helper `plainTextToStrapiBlocks` in `cms` / documentation and keep `frontend/src/lib/strapi.ts` accepting both `StrapiBlock[]` and `string` so existing data or tests never break.
- **Frontend Blocks Renderer & TOC (`frontend/src/components/content/StrapiRichContent.tsx`)**:
  - Pure React rendering using Astryx `Heading`, `Text`, `List`, `ListItem`, `Link`, `VStack`, and `SkeletonImage` (RTL-safe, responsive at 360/390/768/1280).
  - Heading levels are clamped to semantic `h2`/`h3` (never `h1`, preserving `h1 > h2 > h3`).
  - Deterministic slugified anchor IDs supporting Persian/Unicode (`normalizeHeadingId(text, index)`).
  - URL sanitizer (`isSafeHref`) allowing only `http:`, `https:`, `/`, `#`, `mailto:`, `tel:`.
- **Frontend Data & JSON-LD (`frontend/src/lib/strapi.ts`, `frontend/src/lib/jsonld.ts`)**:
  - Populate `author`, `technicalReviewer`, `faq`, `references`, `relatedLinks` in `getStrapiArticle`.
  - Add `faqPageJsonLd(faq)` and update `articleJsonLd(article)` to use `article.author?.name || "تیم فنی ترنج پلاستیک"` and `dateModified: article.reviewedAt || article.updatedAt || article.publishedAt`.
- **Test Strategy**:
  - Unit tests for Strapi Blocks rendering, XSS/unsafe-URL neutralization, TOC anchor generation, `FAQPage` JSON-LD conditional emission, and `Author` fallback in `article-pages.test.tsx` and `jsonld.test.ts`.
