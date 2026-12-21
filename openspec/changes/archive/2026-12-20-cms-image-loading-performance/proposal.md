# Proposal: CMS Image Loading Performance and Static Banner Optimization

## Why
First-visit (uncached) page loads on `/` and `/articles` experience 4.2s–7.5s image delays because `/api/cms-media` proxies full `1200×675` Strapi images without server-side caching or card-sized resizing, and `frontend/public/branding/banners/materials.webp` is 202 KB (`1075×1343`)—roughly 20x heavier than neighboring banner cards.

## What Changes
1. Add optional `thumbnailUrl` to `PublicImage` populated from Strapi `formats.medium` / `formats.small` in `strapi.ts`, and use it in `ContentCard` so small cards do not fetch full-resolution covers.
2. Add server-side fetch revalidation (`next: { revalidate: 86400 }`) and bounded allowlisted width resizing (`w` in `400, 600, 800, 1200` via `sharp`) in `/api/cms-media/route.ts` while preserving all SSRF and origin-allowlist protections.
3. Re-encode and resize `frontend/public/branding/banners/materials.webp` to ≤ 40 KB at card-appropriate dimensions (`600×750`).

## Affected Capabilities
- `cms-media-management`
- `public-visual-experience`

## Explicit Non-Goals
- No relaxation of `/api/cms-media` origin allowlist, MIME verification, or SSRF/traversal checks.
- No layout or visual redesign of the homepage or article cards.
