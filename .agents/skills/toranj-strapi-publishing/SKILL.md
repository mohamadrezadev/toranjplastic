---
name: toranj-strapi-publishing
description: "Use when adding, importing, migrating, or inspecting blog/knowledge-base articles and images for Toranj Plastic in Strapi v5 CMS (cms.toranjplastic.ir) or from Google Drive, or when acting as an admin/editor user on toranjplastic.ir and its Strapi Content Manager. Triggers on requests to upload articles, publish drafts, sync Drive content to Strapi, convert Markdown articles to Strapi Blocks, or verify live site and Strapi article rendering."
---

# Toranj Plastic — Strapi & Live Site Publishing Workflow

Follow this workflow whenever you inspect, prepare, upload, or publish articles and media for Toranj Plastic across Google Drive, Strapi v5 (`cms/`), and the Next.js frontend (`frontend/`).

## 1. Security & Boundaries (Non-Negotiable)

- **Never hardcode or log secrets:** Never write passwords, API tokens, OTPs, or personal phone numbers into files, Git, or command logs. Use credentials provided by the user in the active session only.
- **Draft-first default:** Create new articles as **Draft** (`status=draft`) unless the user explicitly asks to publish immediately.
- **Source of truth:** Check `cms/src/api/article/content-types/article/schema.json` and `frontend/src/components/content/StrapiRichContent.tsx` before assuming field names or block formats.

## 2. Pre-Publish Inspection Checklist

Before uploading or creating anything, inspect both the target environment and the source package:

1. **Live site & Strapi Admin (via `browser` subagent):**
   - **Frontend (`https://toranjplastic.ir/`):** Check homepage, `/articles`, and a sample `/articles/<slug>`. Note: navigating directly to `/auth/login` can time out; navigate to `/account` first so it redirects cleanly to `/auth/login?next=/account`.
   - **Admin panel (`/admin/articles`):** Displays a banner noting that knowledge-base articles are managed in Strapi CMS (`cms.toranjplastic.ir/admin`).
   - **Strapi Admin (`https://cms.toranjplastic.ir/admin`):** Inspect existing `Article`, `Category`, `Tag`, `Author` entries and `Media Library` to avoid duplicate slugs and reuse existing relations.
2. **Source files (Google Drive via `gdrive` CLI or local bundle):**
   - Prefer optimized **`.webp`** images (e.g. inside `toranj-articles.zip` `images/`) over multi-megabyte `.png` originals when both exist.
   - Verify `title` (<= 200 chars), `slug` (unique), `seo.metaTitle` (<= 160 chars), `seo.metaDescription` (<= 320 chars), `seo.canonicalURL`, and `image_alt`.

## 3. Critical Schema & Format Rules

- **`body` must be Strapi v5 Blocks JSON, NOT raw Markdown:**
  - `schema.json` defines `body` as `"type": "blocks"`. Posting a raw Markdown string (even if an external `import-to-strapi.mjs` script attempts it) fails Strapi v5 validation.
  - Run `scripts/markdown-to-blocks.mjs <input-articles.json> <output-blocks.json>` to convert Markdown `body` into Strapi Blocks (`heading` levels 2–3 for automatic Table of Contents in `extractTocFromBlocks`, `paragraph`, `list`, `bold`, and `link` nodes).
  - Because Strapi Blocks has no native table block, the converter transforms Markdown tables (`|...|`) into unordered `list` items with bold column headers so they render cleanly in RTL Persian.
- **Field mapping from `articles.json` to Strapi `Article`:**
  - `focus_keyword` -> `primaryKeyword`
  - `category_slug` -> relation `category` (ensure category exists first)
  - `tags` -> relation `tags` (ensure each tag exists by `slug` first)
  - `image` + `image_alt` -> upload `.webp` to Media Library with `alternativeText: image_alt`, then link `featuredImage`
  - `metaTitle`, `metaDescription`, `canonicalURL` -> component `seo`

## 4. Execution & Verification

1. **Convert:** Run `node .agents/skills/toranj-strapi-publishing/scripts/markdown-to-blocks.mjs <articles.json> <articles-blocks.json>`.
2. **Stage for browser upload (if using `browser` subagent):**
   - Put `.webp` files in `<Artifact Directory Path>/browser_sandbox/uploads/<filename>` (pass bare filenames to `setInputFiles`).
   - Put `<articles-blocks.json>` in `<Artifact Directory Path>/browser_sandbox/references/`.
3. **Upload & Create:**
   - Upload `.webp` assets to Strapi Media Library and set `alternativeText`.
   - Ensure all `categories` and `tags` exist (deduplicate by `slug`).
   - Create each article as **Draft** (skipping existing `slug`s) with `body` set to `bodyBlocks`.
4. **Verify in UI:** Reload Strapi `Content Manager -> Article` and `Media Library` to confirm all assets and draft entries appear with their relations and cover images linked.
