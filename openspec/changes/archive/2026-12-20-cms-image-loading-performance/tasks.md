# Tasks: cms-image-loading-performance

## 1. Strapi Formats & Card Image Selection
- [x] 1.1 Add optional `thumbnailUrl?: string` to `PublicImage` in `frontend/src/lib/public-content.ts` and populate it in `mapImage` (`frontend/src/lib/strapi.ts`) from `formats.medium` / `formats.small` (or proxied `?w=600` fallback).
- [x] 1.2 Update `ContentCard` in `frontend/src/components/content/ContentPage.tsx` to render `image.thumbnailUrl ?? image.url`.

## 2. CMS Media Proxy Caching & Bounded Resizing
- [x] 2.1 Add `parseCmsMediaWidth` (`400 | 600 | 800 | 1200`) in `frontend/src/lib/cms-media.ts` and support `w` resizing with `sharp` + `next: { revalidate: 86400 }` in `frontend/src/app/api/cms-media/route.ts`.
- [x] 2.2 Add unit tests for `parseCmsMediaWidth` and `/api/cms-media` width handling and SSRF safety.

## 3. Static Banner Optimization
- [x] 3.1 Resize and re-compress `frontend/public/branding/banners/materials.webp` with `sharp` to ≤ 40 KB (`34,890` bytes).

## 4. Verification
- [x] 4.1 Run `pnpm --dir frontend typecheck`, `pnpm --dir frontend lint`, relevant Vitest suites, and `pnpm check:architecture`.
