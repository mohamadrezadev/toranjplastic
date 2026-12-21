# Proposal: Polish Public Cards, FAQ Accordion, Landing Grids, Inner Hero/TOC & Nav Breakpoint

## Why

Live visual inspection of the public site at `360px`, `390px`, `768px`, `1056px`, and `1280px` (GitHub Issue #28) uncovered five structural UX defects: mismatched card heights (`+26px` to `+34px`) with BiDi truncation corrupting LTR grade codes (`PA66-GF30` → `-66...`), tall always-open FAQ cards, unoptimized landing blocks on `/injection-molding` (bullet list instead of scannable KPIs) and `/materials` (3+2 orphan grid slot), oversized `52.8px` inner/detail `h1` headings paired with duplicate `"متن مقاله"` headings and padded TOC cards, and an overly conservative `72rem` (`1152px`) desktop nav collapse alongside an initial Home Hero image flash. Addressing these together aligns the public experience with `docs/previews/ui-fixes-prototypes.html` and Astryx token discipline.

## What Changes

- **Cards, Media Ratio & BiDi**: Equalize card row heights (`height: 100%`, remove `align-self: start`), keep `.cardLink` bottom-aligned (`margin-block-start: auto`), switch `.cardMedia` / `.cardPlaceholder` to `16:9`, clamp `.cardTitle` and summary to 2 lines (`maxLines={2}`), and isolate short ASCII/LTR codes inside `<bdi dir="ltr">` so RTL line-clamping does not invert or clip codes like `PA66-GF30`.
- **Compact FAQ Accordion**: Convert `ArticleFaq` across `/products`, `/injection-molding`, `/materials`, `/materials/family/[slug]`, and `/articles/[slug]` from tall open cards into semantic `<details>`/`<summary>` accordions (first item open by default, `>= 44px` touch target, tokenized `+`/`−` toggle and Light/Dark contrast).
- **Landing Grids**: Replace the `/injection-molding` capability bullet list with 4 scannable Astryx KPI `<Card>`s (`۸۰ تا ۴۵۰ تن`, `۵ تا ۱۵۰۰ گرم`, `قالب مشتری`, `کهریزک، تهران`) plus a concise verified cooperation note; upgrade `/materials` to a balanced 5-column polymer family `<Grid>` with equal-height cards, bottom-aligned links, and filter spacing; add a bottom inquiry CTA on `/products`'s wholesale highlights card.
- **Inner Page `h1`, Hero Columns, TOC & Tables**: Scale inner/detail `h1` (`clamp(1.625rem, 2.6vw, 2.25rem)`) and `.sectionTitle` (`clamp(1.35rem, 2vw, 1.75rem)`), widen `.landingTitle`, rebalance hero column weights (`1.15fr` copy / `0.85fr` media), make `ArticleToc` compact and collapsible (`<details open>`), omit redundant `"متن مقاله"` `h2` when Strapi Blocks already includes headings, and render structured `"Label: value — ..."` comparison lists as scrollable Astryx `<Table>`s.
- **Nav Breakpoint & Hero Loading**: Lower the desktop nav collapse threshold from `72rem` (`1152px`) to `63.9375rem` (`< 1024px`) with compact `64rem–74rem` spacing; use static import + `placeholder="blur"` + `loading="eager"` + `decoding="sync"` + `fetchPriority="high"` for the Home Hero image and disable SSR skeleton shimmer on `fetchPriority="high"` detail hero images.

### Non-Goals

- No e-commerce features (no cart, checkout, online payment, live inventory, or automated injection pricing).
- No fabricated metrics, certifications, lead times, or mold-making claims (verified facts on `/injection-molding`, `/materials`, and `/products` remain strictly unchanged).
- No modification to private `/admin/*`, `/account/*`, or `/auth/*` surfaces or pre-existing dirty SEO/CMS-image work on `main`.

## Capabilities

### New Capabilities
*(None — all changes refine existing public capabilities.)*

### Modified Capabilities
- `public-visual-experience`: Equal-height 16:9 cards with 2-line BiDi-safe clamping, compact `<details>` FAQ accordion, balanced `/injection-molding` 4-KPI and `/materials` 5-family grids, scaled inner `h1`/hero columns, and instant high-priority hero image rendering without SSR skeleton flash.
- `responsive-public-shell`: Lower desktop navigation collapse breakpoint to `< 1024px` (`63.9375rem`) so `1024px`, `1056px`, and `1280px` render single-row desktop navigation without wrapping or horizontal overflow.
- `article-rich-content-and-schema`: Compact collapsible `ArticleToc`, omission of duplicate visible `"متن مقاله"` heading when Strapi Blocks already supplies headings, and accessible horizontally-contained `<Table>` rendering for structured comparison lists.

## Impact

- `frontend/src/components/content/Content.module.css`, `ContentPage.tsx`, `StrapiRichContent.tsx`, `SkeletonImage.tsx`, `DetailHeroMedia.tsx`
- `frontend/src/components/navigation/Navigation.module.css`
- `frontend/src/app/(public)/page.tsx`, `page.module.css`
- `frontend/src/app/(public)/(content)/injection-molding/page.tsx`, `materials/page.tsx`, `products/page.tsx`, `articles/[slug]/page.tsx`
- Unit tests (`ContentPage.test.tsx`, `page.test.tsx`, `article-pages.test.tsx`, `service-pages.test.tsx`, `material-pages.test.tsx`, `navigation.test.tsx`) and Playwright E2E specs (`public-shell.spec.ts`, `public-content.spec.ts`, `public-content-variants.spec.ts`, `public-home-*.png` snapshots).
