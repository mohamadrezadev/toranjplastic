# Design: Harden Strapi MCP Workflow

## Architecture & Module Boundaries
- `tools/strapi-mcp/src/strapi-client.ts` (or pure helper module `src/mcp-handlers.ts`):
  - Extract tool definitions and request handlers into testable, dependency-injected functions (`createStrapiMcpHandlers({ fetchFn, strapiBaseUrl, siteBaseUrl, apiToken })`) so unit tests can verify every tool, validation rule, and error path without a live Strapi instance.
  - `src/index.ts` wires `StdioServerTransport` and `process.env` into `createStrapiMcpHandlers`.
- **URL Resolution:**
  - `STRAPI_BASE_URL`: `process.env.STRAPI_URL || process.env.STRAPI_API_URL || "http://localhost:1337"`, normalized without trailing `/api` or `/`.
  - `SITE_BASE_URL`: `process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"`, validated with `new URL(...)` and normalized without trailing `/`.
- **Security Controls:**
  - `strapi_create_article` only creates drafts (`publishedAt: null`). Passing `status: "published"` returns an explicit error.
  - `strapi_update_article_draft` updates draft fields without publishing.
  - `strapi_publish_article` requires `confirmHumanApproval: z.literal(true)` (and schema description explicitly states human confirmation is mandatory).
  - `strapi_delete_article` requires `confirmDelete: z.literal(true)` so accidental or routine agent calls fail safely.
  - `STRAPI_API_TOKEN` is never logged or returned in tool responses.
- **Validation:**
  - Zod schemas validate `title` (min 3, max 200), `slug` (`/^[a-z0-9]+(?:-[a-z0-9]+)*$/`), `summary` (min 10), `body` (min 20), `categoryDocumentId` (non-empty), `seo.metaTitle` (max 160), and `seo.metaDescription` (max 320), matching `cms/src/api/article` and `cms/src/components/shared/seo.json`.
  - Before `POST /api/articles`, query `/api/articles?filters[slug][$eq]=...&status=draft` (and default published) to ensure slug uniqueness.
- **Test Strategy:**
  - Compile with `tsc` (`pnpm --filter @toranj/strapi-mcp build` or `npm run build` in `tools/strapi-mcp`) and run `node --test dist/**/*.test.js` via `"test"` script in `tools/strapi-mcp/package.json`.
- **Rollout & Rollback:**
  - Backward-compatible for MCP clients calling `strapi_list_categories`, `strapi_list_tags`, `strapi_search_articles`, and `strapi_create_article` (when `status` is omitted or `"draft"`). Rollback is a clean revert of `tools/strapi-mcp/`.
