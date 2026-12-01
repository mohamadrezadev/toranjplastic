# Proposal: Upgrade Article Rich Content and Strapi Schema

## Why
Currently `cms/src/api/article/content-types/article/schema.json` uses a plain `richtext` `body` field without `Author`, `FAQ`, `References`, or editorial metadata (`contentType`, `expertiseLevel`, `primaryKeyword`, `searchIntent`, `reviewedAt`, `relatedLinks`). On the frontend, `PreservedText` splits plain text by blank lines and cannot render Strapi Blocks (JSON) headings, lists, quotes, images, links, or an automatic Table of Contents (TOC) with stable anchors.

## What Changes
- **Capability `article-rich-content-and-schema`**:
  - Upgrade `cms/src/api/article/content-types/article/schema.json` to use `type: "blocks"` for `body`, and add `Author` (`cms/src/api/author/`) plus shared components (`shared.faq-item`, `shared.reference-item`, `shared.related-link`) and editorial fields (`contentType`, `expertiseLevel`, `primaryKeyword`, `searchIntent`, `reviewedAt`).
  - Document migration/compatibility for existing string-based `body` records and the 10-article import script (providing a safe string-to-Blocks converter and dual-format frontend fallback).
  - Implement a safe, XSS-free Strapi Blocks renderer (`StrapiRichContent`) and automatic TOC (`ArticleToc`) with stable Persian/Unicode heading anchors in `frontend/src/components/content/`.
  - Render `ArticleFaq` (with `FAQPage` JSON-LD only when FAQ items are present), `ArticleReferences`, related internal links, and `Author` / technical reviewer attribution (defaulting to «تیم فنی ترنج پلاستیک» in Phase 1).

## Non-Goals
- Does not store redundant calculated fields (such as reading time) in Strapi.
- Does not fabricate real staff names or unverified external references.
- Does not allow unsanitized HTML injection or `javascript:`/`data:` link URLs.
