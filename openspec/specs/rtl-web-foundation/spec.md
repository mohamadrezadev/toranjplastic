## Purpose

Define the Persian RTL, provisional token, responsive-accessibility, and indexing foundation for the web application.
## Requirements
### Requirement: Persian RTL document foundation
The web application SHALL render its root document with Persian language metadata and right-to-left direction, while isolating phone numbers, email addresses, identifiers, codes, and URLs as left-to-right data.

#### Scenario: Render the foundation page
- **WHEN** a browser requests the root page
- **THEN** the document SHALL declare `lang="fa"` and `dir="rtl"` and the visible foundation content SHALL be Persian

### Requirement: Semantic provisional design tokens
The web application SHALL expose the Design System v2 colors, spacing, radius, typography, status, and section accents as semantic CSS custom properties and SHALL identify them as provisional until brand approval.

#### Scenario: Style a product section
- **WHEN** a frontend component needs a brand or status color
- **THEN** it SHALL consume the relevant semantic token instead of hard-coding business and status meaning into a generic component

### Requirement: Responsive accessible foundation
The phase-zero page SHALL remain usable without unintended horizontal scrolling at viewport widths 360, 390, 768, and 1280 pixels and SHALL provide visible keyboard focus and reduced-motion behavior.

#### Scenario: Use the page at a required viewport
- **WHEN** the page is rendered at any required test width
- **THEN** content SHALL fit the viewport, interactive targets SHALL remain operable, and the layout SHALL preserve RTL reading order

#### Scenario: Navigate by keyboard
- **WHEN** a user tabs to an interactive element
- **THEN** the element SHALL display a visible focus indicator that is not conveyed by color alone

### Requirement: Unapproved foundation content is not indexed
The phase-zero application shell SHALL instruct search engines not to index or follow its placeholder foundation page.

#### Scenario: Inspect root metadata before content approval
- **WHEN** the production content and identity have not been approved
- **THEN** the root metadata SHALL specify `noindex` and `nofollow`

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

