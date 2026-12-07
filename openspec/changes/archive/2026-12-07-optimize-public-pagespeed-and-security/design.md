# Design: Optimize Public PageSpeed, Font/Media Delivery, Accessibility, and Security Headers

## Architecture & Boundaries

1. **Image Optimization (`frontend/package.json`, `frontend/next.config.ts`, `frontend/Dockerfile`, `frontend/src/app/(public)/page.tsx`)**
   - Install `sharp` as a production dependency in `frontend` so `/_next/image` actively resizes and re-encodes images in production containers instead of passing through raw files.
   - Configure `images.formats: ["image/avif", "image/webp"]` and add `STRAPI_S3_PUBLIC_URL` (plus optional build args in `Dockerfile`) to `s3RemotePatterns`.
   - On the home hero `<Image>`, replace deprecated/low-priority `priority` with `preload` and `fetchPriority="high"` so Next.js 16.4.6 preloads the LCP asset with high fetch priority.
   - Pass accurate natural `width`/`height` dimensions on the three capability banner `<Image>` elements (`1122×1402` for `injection-services.webp` and `materials.webp`; `1200×1200` for `spice-dispenser.webp`).

2. **Font Preloading & Scoped Loading (`frontend/src/design-system/fonts.ts`, `tokens.css`, `app/layout.tsx`, portal layouts)**
   - Load self-hosted `Vazirmatn Variable` `.woff2` subsets (`arabic` and `latin`) via two separate `next/font/local` calls (`vazirmatnArabic` and `vazirmatnLatin`) with explicit `unicode-range` declarations matching `@fontsource-variable/vazirmatn/index.css`, `display: "swap"`, `preload: true`, and `adjustFontFallback: "Arial"`. Separating the two subsets prevents identical weight/style entries in a single `localFont` call from overriding each other.
   - Register both CSS variables on `<html className={...}>` and wire `--font-family-fa` in `tokens.css` to `var(--font-vazirmatn-arabic), var(--font-vazirmatn-latin), "Vazirmatn Variable", Tahoma, Arial, sans-serif`. This registers fonts in Next.js `next-font-manifest.json`, eliminates the CSS->font waterfall, removes Next's fallback `<link rel="preconnect" href="/">`, and reduces font-swap CLS.
   - Move `@fontsource/poppins/700.css` and `800.css` out of root `app/layout.tsx` into `auth/layout.tsx`, `account/layout.tsx`, `inquiry/layout.tsx`, and `admin/layout.tsx` (the only surfaces rendering `--font-family-brand`).

3. **Composited Skeleton Animation & Accessible Card Links (`Content.module.css`, `ContentPage.tsx`)**
   - Replace `@keyframes mediaShimmer` (`background-position`) with a GPU-composited `opacity` pulse (`1` -> `0.65` -> `1`) using existing token `var(--color-surface-subtle)` (keeping zero raw color literals per `ContentPage.test.tsx`).
   - Add `label={`مشاهده جزئیات ${title}`}` to the Astryx `<Link>` in `ContentPage.tsx` (`@astryxdesign/core/Link` forwards `label` to `aria-label`), satisfying `identical-links-same-purpose` and WCAG 2.5.3 while keeping the visible text `مشاهده جزئیات ←`.

4. **Same-Origin CMS Media Proxy (`frontend/src/lib/cms-media.ts`, `frontend/src/app/api/cms-media/route.ts`, `frontend/src/lib/strapi.ts`)**
   - Pure URL/origin policy helpers live in `cms-media.ts`:
     - Exact origin allowlist built from `STRAPI_S3_PUBLIC_URL`, `STRAPI_S3_ENDPOINT`, `STRAPI_MEDIA_ORIGIN`, `STRAPI_URL`, `STRAPI_API_URL`.
     - Rejects non-HTTP(S), embedded credentials, and `..` / null-byte paths.
     - Optional `STRAPI_S3_INTERNAL_FETCH=true` rewrites `STRAPI_S3_PUBLIC_URL` origin to `STRAPI_S3_ENDPOINT` on the server so container-to-S3 fetches avoid external hairpin routing.
     - Optional `STRAPI_MEDIA_PROXY_ENABLED` (`"false"` disables, `"true"` forces for all allowlisted origins; default proxies when URL origin matches `STRAPI_S3_PUBLIC_URL` or `STRAPI_S3_ENDPOINT`).
   - `GET /api/cms-media` fetches upstream with `redirect: "error"`, 8s timeout, no cookies/auth headers, validates MIME against `image/webp | image/jpeg | image/png | image/avif | image/gif` (explicitly rejecting `image/svg+xml`), and responds with `X-Content-Type-Options: nosniff` and long public cache headers (`max-age=86400, s-maxage=604800, stale-while-revalidate=2592000`).
   - `strapi.ts` rewrites `featuredImage` and rich-text `image` block URLs through `toCmsMediaProxyPath` only when `shouldProxyCmsMediaUrl` matches.

5. **Security Headers & Build Target (`frontend/src/lib/security-headers.ts`, `next.config.ts`, `package.json`, `tsconfig.json`)**
   - `security-headers.ts` is a zero-runtime-dependency TypeScript module imported cleanly by `next.config.ts` `headers()` for `source: "/(.*)"`.
   - Emits `Content-Security-Policy` (allowing `'self'`, `'unsafe-inline'` scripts/styles required by Next.js/Astryx/theme-bootstrap/JSON-LD, `'unsafe-eval'` only when `NODE_ENV !== "production"`, `upgrade-insecure-requests` only when `NEXT_PUBLIC_SITE_URL` starts with `https://`, plus configured API/media/Umami origins), `Strict-Transport-Security`, `Cross-Origin-Opener-Policy: same-origin`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy`.
   - Preserves `cacheComponents: true` (no per-request dynamic middleware/headers).
   - Adds modern `browserslist` to `frontend/package.json` and sets `tsconfig.json` `target` to `ES2022`.

## Rollout & Rollback

- Document new optional environment variables (`STRAPI_MEDIA_PROXY_ENABLED`, `STRAPI_S3_INTERNAL_FETCH`) in `.env.example` and pass optional S3 build args in `frontend/Dockerfile`.
- All changes are confined to `frontend/` and `.env.example`; no database migrations, backend API changes, or Strapi schema changes are needed. Rollback is reverting the change commit and redeploying the frontend container.

## Test Strategy

- Unit & security tests:
  - `security-headers.test.ts` (HTTPS production vs HTTP localhost directives, allowlisted origins).
  - `api/cms-media/route.test.ts` (allowlisted raster streaming, cache headers, SSRF origin rejection, credential/traversal rejection, SVG/HTML/redirect rejection, cookie stripping, timeout handling).
  - `strapi.test.ts` (S3 URL proxy rewriting + unchanged local `/uploads` default).
  - `page.test.tsx`, `ContentPage.test.tsx`, `article-pages.test.tsx`, `architecture.test.ts`.
- Full frontend gates: `typecheck`, `lint`, `check:architecture`, `test`, and `build` (verifying `.next/server/next-font-manifest.json` contains Vazirmatn `.woff2` entries).
