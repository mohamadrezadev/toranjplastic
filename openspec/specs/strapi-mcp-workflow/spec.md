# strapi-mcp-workflow Specification

## Purpose
TBD - created by archiving change harden-strapi-mcp-workflow. Update Purpose after archive.
## Requirements
### Requirement: Draft-first article creation
The Strapi MCP server SHALL default all agent-initiated article creation to `draft` (`publishedAt: null`) and SHALL NOT allow `strapi_create_article` to publish an article directly.

#### Scenario: Creating an article without status creates a draft
- **WHEN** an MCP client calls `strapi_create_article` with valid `title`, `slug`, `summary`, `body`, and `categoryDocumentId` and omits `status`
- **THEN** the server sends `publishedAt: null` to Strapi and returns `status: "draft"`

#### Scenario: Attempting to publish via create tool is rejected
- **WHEN** an MCP client calls `strapi_create_article` with `status: "published"`
- **THEN** the server returns an MCP error (`isError: true`) instructing the client to create a draft and use the human-confirmed publish workflow

### Requirement: Separated draft update and human-confirmed publish
The Strapi MCP server SHALL separate draft editing (`strapi_update_article_draft`) from publishing (`strapi_publish_article`), and publishing SHALL require explicit human confirmation (`confirmHumanApproval: true`).

#### Scenario: Updating an existing draft
- **WHEN** an MCP client calls `strapi_update_article_draft` with a `documentId` and updated fields
- **THEN** the server updates the draft in Strapi without setting `publishedAt`

#### Scenario: Publishing without explicit human confirmation is rejected
- **WHEN** an MCP client calls `strapi_publish_article` with `confirmHumanApproval: false` or omitted
- **THEN** the server rejects the request with `isError: true` and does not call Strapi publish

#### Scenario: Publishing with explicit human confirmation succeeds
- **WHEN** an MCP client calls `strapi_publish_article` with `documentId` and `confirmHumanApproval: true`
- **THEN** the server sets `publishedAt` to the current ISO timestamp in Strapi and returns the resolved `liveUrl`

### Requirement: Guarded article deletion
The Strapi MCP server SHALL NOT allow unconfirmed deletion of articles via `strapi_delete_article`.

#### Scenario: Deleting without explicit confirmation is rejected
- **WHEN** an MCP client calls `strapi_delete_article` without `confirmDelete: true`
- **THEN** the server returns `isError: true` and does not send a `DELETE` request to Strapi

### Requirement: Input and slug validation
The Strapi MCP server SHALL validate required fields, `slug` format (lowercase ASCII letters, numbers, and hyphens), slug uniqueness before creation, and SEO metadata lengths.

#### Scenario: Invalid slug format is rejected
- **WHEN** an MCP client submits a `slug` containing spaces, uppercase letters, or non-ASCII characters
- **THEN** the server returns `isError: true` with a clear validation message before calling Strapi `POST`

#### Scenario: Duplicate slug is rejected
- **WHEN** an MCP client submits a `slug` that already exists in Strapi
- **THEN** the server returns `isError: true` indicating the slug is already in use

### Requirement: Environment-based public URLs
The Strapi MCP server SHALL construct article `url` and `liveUrl` values from `SITE_URL` or `NEXT_PUBLIC_SITE_URL` (falling back to `http://localhost:3000` only when unset) instead of hardcoding `http://localhost:3000`.

#### Scenario: Production site URL is used when configured
- **WHEN** `SITE_URL` or `NEXT_PUBLIC_SITE_URL` is set to `https://toranjplastic.com/`
- **THEN** returned `url` and `liveUrl` values use `https://toranjplastic.com/articles/<slug>` without double slashes

### Requirement: Multi-field duplicate search
`strapi_search_articles` SHALL search across `title`, `summary`, and `slug` so agents can detect existing coverage on a topic even when the exact title differs.

#### Scenario: Search query matches title, summary, or slug
- **WHEN** an MCP client calls `strapi_search_articles` with `query: "پلی پروپیلن"`
- **THEN** the Strapi query includes `$or` filters on `title`, `summary`, and `slug` using `$containsi`

