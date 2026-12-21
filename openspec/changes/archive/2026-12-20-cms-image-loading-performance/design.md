# Design: CMS Image Loading Performance and Static Banner Optimization

## 1. `/api/cms-media` Proxy Optimization
- Upstream `fetch(upstreamUrl, ...)` in `frontend/src/app/api/cms-media/route.ts` adds `next: { revalidate: 86400 }` so Next.js Data Cache serves repeated cold browser requests without hitting S3 each time.
- Optional query parameter `w` is parsed by `parseCmsMediaWidth(rawWidth)` in `frontend/src/lib/cms-media.ts`, accepting only allowlisted integer widths `[400, 600, 800, 1200]` (invalid/out-of-range values are ignored or clamped to the nearest allowlisted width so arbitrary DoS resize dimensions are impossible).
- When `w` is specified and `verifiedMime !== "image/gif"`, the buffer is resized with `sharp(buffer).resize({ width: w, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer()` and served with `content-type: image/webp`. If `w` is omitted, the upstream body is streamed directly as before.

## 2. Strapi Responsive Format Mapping
- `PublicImage` in `frontend/src/lib/public-content.ts` adds `thumbnailUrl?: string`.
- `mapImage` in `frontend/src/lib/strapi.ts` checks `record.formats?.medium?.url` then `record.formats?.small?.url` (and `toCmsMediaProxyPath` appends `&w=600` when proxying `thumbnailUrl` or falls back to `formatImageUrl` with `&w=600` if no `formats` exist).
- `ContentCard` in `frontend/src/components/content/ContentPage.tsx` uses `image.thumbnailUrl ?? image.url`.

## 3. Static Asset `materials.webp`
- Re-encode `frontend/public/branding/banners/materials.webp` from `1075×1343` (202 KB) to `600×750` WebP (quality 78) using `sharp`, bringing it under 40 KB.

## 4. Test Strategy & Rollback
- Extend `frontend/src/app/api/cms-media/route.test.ts` (or `cms-media.test.ts`) to test `parseCmsMediaWidth` and `/api/cms-media` width resizing + SSRF rejection.
- Verify `strapi.test.ts`, `ContentPage.test.tsx`, `typecheck`, `lint`, and `pnpm check:architecture`.
- Rollback: Revert the commit; `materials.webp` can be restored from git.
