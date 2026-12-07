## MODIFIED Requirements

### Requirement: Delivered Persian typography
The frontend SHALL bundle and load `Vazirmatn Variable` as the primary Persian UI typeface from a versioned local application dependency via `next/font/local` (with explicit `unicode-range` subset declarations for Arabic/Persian and Latin, `display: "swap"`, `preload: true`, and `adjustFontFallback: "Arial"`) and SHALL reference those delivered CSS font variables through `--font-family-fa` with safe local fallbacks. The brand wordmark Poppins family SHALL only be imported on layouts/surfaces that render `--font-family-brand` (`auth`, `account`, `inquiry`, and `admin`), rather than blocking public catalog pages. The application MUST NOT depend on an undeclared local font or runtime third-party font request (`fonts.googleapis.com` or `next/font/google`) for its intended Persian presentation.

#### Scenario: Public page renders Persian content
- **WHEN** a browser loads the public application
- **THEN** the computed body font family SHALL prefer the bundled Persian typeface (`Vazirmatn`) and Persian headings, controls, and body text SHALL inherit it consistently

#### Scenario: Persian route is displayed
- **WHEN** a browser opens a Persian public, auth, customer, inquiry, or admin screen
- **THEN** headings, body, inputs, and buttons SHALL prefer the bundled `Vazirmatn` font variables and retain RTL reading order

#### Scenario: Public page renders Persian content with preloaded self-hosted font
- **WHEN** a browser loads the public application
- **THEN** the computed body font family SHALL prefer the bundled `Vazirmatn` font variables exposed on `<html>`
- **AND** Next.js SHALL register the local `.woff2` subsets in `next-font-manifest.json` for direct preloading without emitting third-party font requests or unused same-origin `preconnect` hints.

#### Scenario: Authenticated or admin wordmark surface is displayed
- **WHEN** a visitor opens `/auth/*`, `/account*`, `/inquiry*`, or `/admin*`
- **THEN** the layout SHALL load the bundled `@fontsource/poppins` weights used by `--font-family-brand` while retaining `Vazirmatn` for Persian UI text and RTL reading order.

#### Scenario: Bundled font cannot be applied
- **WHEN** the preferred font asset fails to load
- **THEN** the application SHALL fall back to the declared system stack without hiding content, breaking RTL order, or causing page-level horizontal overflow at 360, 390, 768, or 1280 pixels.
