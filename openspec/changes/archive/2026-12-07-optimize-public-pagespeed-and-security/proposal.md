# Proposal: Optimize Public PageSpeed, Font/Media Delivery, Accessibility, and Security Headers

## Why

A mobile PageSpeed Insights / Lighthouse audit of `https://www.toranjplastic.ir` (Performance 86, Best Practices 96, Accessibility 100, SEO 100) surfaced concrete frontend delivery, media resilience, accessibility, and HTTP hardening defects:
- `sharp` is not installed in `frontend`, so `/_next/image` serves unresized/uncompressed raw WebP files (wasting ~166 KiB across capability banners and delaying Speed Index / LCP).
- The home LCP hero image (`/branding/banners/home-hero.webp`) sets `priority` without `preload` and `fetchPriority="high"`, resulting in a 3,670 ms resource load delay.
- `Vazirmatn Variable` is loaded via `@fontsource-variable/vazirmatn` CSS instead of `next/font/local`, creating a multi-hop CSS -> font dependency chain (5,958 ms critical path), causing Next.js to inject an unused `<link rel="preconnect" href="/">`, and contributing to a 0.016 CLS on font swap; meanwhile `@fontsource/poppins` is bundled globally in root layout even though `--font-family-brand` is only used on auth/account/admin wordmarks.
- `SkeletonImage` animates `background-position` (`mediaShimmer`), triggering non-composited main-thread animations on lazy card images.
- Card detail links (`مشاهده جزئیات ←`) share identical accessible names across different destinations (`identical-links-same-purpose`).
- Article images hosted on `s3.toranjplastic.ir` are fetched directly by client browsers and timed out (`ERR_TIMED_OUT`), dropping Best Practices to 96.
- Baseline HTTP security headers (`Content-Security-Policy`, `Strict-Transport-Security`, `Cross-Origin-Opener-Policy`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`) are absent from frontend responses.
- `frontend/package.json` lacks a modern `browserslist` and `tsconfig.json` targets `ES2017`, bundling unnecessary Baseline polyfills.

## What Changes

- Update `public-visual-experience`:
  - Add `preload` and `fetchPriority="high"` to the home hero LCP image and accurate natural `width`/`height` dimensions on capability banner images.
  - Replace the non-composited `background-position` shimmer animation on `.mediaLoading` with a GPU-composited `opacity` animation respecting `prefers-reduced-motion`.
  - Give each `ContentCard` detail link (`مشاهده جزئیات`) a unique accessible Persian name (`مشاهده جزئیات <title>`) while preserving the visible Persian label and RTL layout.
- Update `design-system-core`:
  - Load `Vazirmatn Variable` via `next/font/local` with explicit `unicode-range` subset declarations (`arabic` and `latin`), `display: "swap"`, `preload: true`, and `adjustFontFallback: "Arial"` while keeping fonts 100% self-hosted (never `fonts.googleapis.com` or `next/font/google`).
  - Scope `@fontsource/poppins` imports to the `auth`, `account`, `inquiry`, and `admin` layouts that render `--font-family-brand`.
- Update `rtl-web-foundation`:
  - Bundle `sharp` in `frontend` and enable AVIF/WebP image optimization in `next.config.ts` and `frontend/Dockerfile`.
  - Emit baseline HTTP security headers via `next.config.ts` `headers()` using a dedicated pure TypeScript helper (`security-headers.ts`) without breaking `cacheComponents`, theme bootstrap, JSON-LD, RTL behavior, or HTTP local development.
  - Declare a modern `browserslist` and `ES2022` TypeScript target.
- Update `strapi-headless-cms`:
  - Add a hardened same-origin public CMS media proxy (`GET /api/cms-media?url=...`) restricted strictly to configured CMS/S3 origins with raster MIME validation (rejecting SVG/HTML), no redirects, no credential forwarding, and cache headers.
  - Rewrite configured Strapi S3 image URLs through `/api/cms-media` so public pages and crawlers do not fail on direct S3 origin timeouts.

## Non-Goals

- No ecommerce features (shopping cart, online payment, live inventory, or automated pricing).
- No unapproved business claims, capacity/delivery promises, or mock CMS content.
- No external CDN font requests (`fonts.googleapis.com` / `next/font/google`).
- No Astryx upstream CSS fork or per-request dynamic nonce CSP middleware that would disable Next.js `cacheComponents` static/partial caching.

## Affected Capabilities

- `public-visual-experience`
- `design-system-core`
- `rtl-web-foundation`
- `strapi-headless-cms`
