# Proposal: Harden Strapi MCP Workflow

## Why
Currently `tools/strapi-mcp/src/index.ts` exposes `strapi_create_article` with `status = "published"` as the default, hardcodes `http://localhost:3000` for returned article URLs, only searches article titles in `strapi_search_articles`, exposes `strapi_delete_article` without human confirmation guards, and has no automated unit tests. This creates an accidental-publishing and content-deletion risk during AI-assisted editorial workflows.

## What Changes
- **Capability `strapi-mcp-workflow`**:
  - Change article creation default in `tools/strapi-mcp` to `draft` only (`strapi_create_article` / `strapi_create_article_draft`), preventing agents from publishing directly without explicit human approval.
  - Separate draft creation/update tools from explicit human-confirmed publishing (`strapi_publish_article` requiring explicit confirmation token/flag) and guard/disable unconfirmed deletion (`strapi_delete_article`).
  - Add input validation (required fields, kebab-case `slug` format and uniqueness check, SEO lengths, valid `categoryDocumentId` / `tagDocumentIds`).
  - Resolve public article URLs from environment (`SITE_URL` or `NEXT_PUBLIC_SITE_URL`, normalized) instead of hardcoded `http://localhost:3000`.
  - Expand `strapi_search_articles` to search across `title` and `summary` (and optionally `slug`) to prevent duplicate topics.
  - Add automated tests using Node's built-in test runner (`node --test`) and update `tools/strapi-mcp/README.md`.

## Non-Goals
- Does not change Strapi CMS schemas (`cms/src/api/article`), Next.js frontend routes, or Strapi Blocks rendering (covered in Phases 2 and 3).
- Does not introduce ecommerce, pricing, or unverified product claims.
- Does not auto-publish articles or bypass Strapi permissions.
