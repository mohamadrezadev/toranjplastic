# Tasks: Harden Strapi MCP Workflow

- [x] 1. Refactor `tools/strapi-mcp/src/` into a testable handler module (`handlers.ts`) and stdio entrypoint (`index.ts`)
- [x] 2. Enforce draft-only creation in `strapi_create_article`, add `strapi_update_article_draft` and `strapi_publish_article` (with `confirmHumanApproval: true`), and guard `strapi_delete_article` (with `confirmDelete: true`)
- [x] 3. Add Zod validation for required fields, slug format/uniqueness, and SEO lengths, plus `SITE_URL` / `NEXT_PUBLIC_SITE_URL` resolution and multi-field `strapi_search_articles`
- [x] 4. Add unit tests (`tools/strapi-mcp/src/handlers.test.ts`) and `"test"` script in `tools/strapi-mcp/package.json` covering draft default, publish/delete guards, validation errors, search filters, and production `SITE_URL`
- [x] 5. Update `tools/strapi-mcp/README.md` and run `tsc` build and unit tests to verify all checks pass
