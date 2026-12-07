## ADDED Requirements

### Requirement: Production image optimization and modern JS compilation baseline
The frontend application SHALL include `sharp` in its production dependencies, configure Next.js image optimization with AVIF and WebP output formats (`formats: ["image/avif", "image/webp"]`), and target modern Baseline browsers via `browserslist` and `ES2022` compilation without breaking RTL layouts or functionality at 360, 390, 768, or 1280 pixels.

#### Scenario: Production image optimizer serves responsive variants
- **WHEN** the frontend Docker image or production build processes a `/_next/image` request
- **THEN** `sharp` SHALL be installed in production `node_modules` and Next.js SHALL be configured to emit AVIF/WebP variants.

### Requirement: Baseline HTTP security headers
The frontend SHALL emit baseline HTTP security headers (`Content-Security-Policy`, `Strict-Transport-Security`, `Cross-Origin-Opener-Policy`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, and `Permissions-Policy`) on application routes with strict origin allowlists derived from configured media, API, site, and analytics origins.

#### Scenario: Production HTTPS site requests document headers
- **WHEN** `NODE_ENV=production` and `NEXT_PUBLIC_SITE_URL` uses `https:`
- **THEN** `buildSecurityHeaders` SHALL emit `Content-Security-Policy` including `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`, `upgrade-insecure-requests`, and only configured `img-src` / `connect-src` / `script-src` origins (without `'unsafe-eval'`), alongside `Strict-Transport-Security`, `Cross-Origin-Opener-Policy: same-origin`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Permissions-Policy`.

#### Scenario: Local HTTP development or E2E runs over localhost
- **WHEN** `NEXT_PUBLIC_SITE_URL` uses `http:` (such as `http://localhost:3000`)
- **THEN** `Content-Security-Policy` SHALL NOT include `upgrade-insecure-requests` so local HTTP navigation and Playwright verification continue to function cleanly.
