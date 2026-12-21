# Delta Spec: cms-media-management

## ADDED Requirements

### Requirement: Bounded Width Resizing and Server Cache in CMS Media Proxy
The `/api/cms-media` route MUST cache verified upstream image fetches via Next.js server revalidation and support an optional `w` width parameter restricted to bounded allowlisted widths (`400`, `600`, `800`, `1200`), resizing raster images to WebP via `sharp` without weakening origin allowlist, MIME type, or path-traversal checks.

#### Scenario: Requesting a card-sized image with allowlisted width
- **WHEN** a client requests `/api/cms-media?url=<allowlisted-url>&w=600`
- **THEN** the proxy validates the origin, fetches the upstream image with server-side revalidation caching, resizes it to width `600` (without enlarging smaller images) in WebP format, and returns `200 OK` with `Cache-Control: public, ...` and `X-Content-Type-Options: nosniff`.

#### Scenario: Rejecting non-allowlisted or unsafe URLs even with width parameter
- **WHEN** a client requests `/api/cms-media?url=https://evil.example/a.webp&w=400`
- **THEN** the proxy returns `403 Forbidden` before making any upstream request.

### Requirement: Card Thumbnail Selection from Strapi Image Formats
`mapImage` in `frontend/src/lib/strapi.ts` MUST extract `formats.medium` or `formats.small` (when present) as `PublicImage.thumbnailUrl` (proxied when needed) while keeping `url` as the full-resolution image for detail hero views and JSON-LD.

#### Scenario: Strapi article image with responsive formats
- **WHEN** Strapi returns a `featuredImage` containing `formats.small` or `formats.medium`
- **THEN** `PublicImage.thumbnailUrl` points to the smaller format (and `ContentCard` renders `thumbnailUrl ?? url`), while `PublicImage.url` remains the full-resolution URL.
