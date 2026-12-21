# Design: Polish Public Cards, FAQ Accordion, Landing Grids, Inner Hero/TOC & Nav Breakpoint

## Context

All changes are confined to `frontend/` public presentation routes and shared components (`@astryxdesign/core` v0.7.13 + `tokens.css` variables, Persian RTL, Light + Dark themes). No backend APIs, Prisma schemas, or authentication/authorization boundaries change. Pre-existing uncommitted diffs on `main` (`ContentPage.tsx:161` `thumbnailUrl`, `openspec/specs/public-visual-experience/spec.md` lines 141–146, shortened `<meta description>` and JSON-LD in `injection-molding/page.tsx` and `products/page.tsx`) must remain preserved.

## Goals / Non-Goals

- **Goals**:
  1. Equalize multi-column `ContentCard` row heights with `16:9` media, bottom-aligned `.cardLink`, 2-line title/summary clamping, and `<bdi dir="ltr">` token isolation for ASCII codes (`PA66-GF30`).
  2. Convert `ArticleFaq` to semantic `<details>`/`<summary>` accordions (`>= 44px` touch targets, tokenized contrast in Light + Dark).
  3. Upgrade `/injection-molding` capabilities to 4 scannable Astryx KPI cards + verified note, `/materials` polymer families to a balanced 5-column grid, and `/products` wholesale highlights card with an inquiry CTA.
  4. Scale inner/detail `h1` (`26px–36px`) strictly above `.sectionTitle` (`21.6px–28px`), balance hero columns (`1.15fr` copy / `0.85fr` media), compact `ArticleToc`, avoid duplicate `"متن مقاله"` headings when Strapi Blocks has headings, and render structured `"Label: value — ..."` comparison lists as Astryx `<Table>`s.
  5. Keep desktop navigation single-row at `1024px`–`1280px` (`< 100px` height) and eliminate Home/Detail hero initial blank/shimmer flashes.
- **Non-Goals**: Changing Home `#home-title` size, adding e-commerce flows, altering backend/Strapi schemas, or modifying unrelated admin/auth snapshots.

## Decisions

1. **Equal-Height Cards & BiDi Helper (`Content.module.css`, `ContentPage.tsx`)**:
   - Remove `align-self: start;` from `.card` and set `height: 100%;` so Astryx `<Grid>` stretches row siblings uniformly while `.cardLink` stays pinned to the bottom via `margin-block-start: auto;`.
   - Switch `.cardMedia` and `.cardPlaceholder` (including mobile/single-column breakpoints) to `aspect-ratio: 16 / 9`.
   - Clamp `.cardTitle` via `maxLines={2} hasTruncateTooltip={false}` on `<Heading>` (`clamp(1rem, 1.4vw, 1.125rem)`) and summary via `maxLines={2} hasTruncateTooltip={false}` on `<Text>`.
   - Implement `formatBidiSummary(text)` in `ContentPage.tsx` (used for both card `title` and `summary`) splitting on ASCII technical identifiers (including digit-leading codes like `3M-90`, single-space codes like `PA66 GF30`/`ISO 9001`, and plus-joined codes like `ABS+PC`, while skipping URLs) and wrapping tokens `<= 24` chars containing ASCII letters in `<bdi dir="ltr" className={styles.ltrInline}>` (`direction: ltr; unicode-bidi: isolate; white-space: nowrap;`) so RTL `-webkit-line-clamp` never breaks or reverses `PA66-GF30` into `-66...`.
2. **Semantic FAQ Accordion (`StrapiRichContent.tsx`, `Content.module.css`)**:
   - Render `ArticleFaq` items as `<details open={idx === 0} className={styles.faqItem}>` with `<summary className={styles.faqSummary}>` (`min-block-size: var(--control-min-height);`, CSS `::after` `+`/`−`, `:focus-visible` `var(--focus-ring)`) and `<Text as="p" color="secondary" className={`${styles.preserved} ${styles.faqAnswer}`}>`. Native `<details>` guarantees zero-JS operability and clean keyboard activation (`Enter`/`Space`).
3. **Landing Grids (`injection-molding/page.tsx`, `materials/page.tsx`, `products/page.tsx`)**:
   - `/injection-molding`: Render `INJECTION_KPI_ITEMS` (4 verified KPI `<Card>`s: `۸۰ تا ۴۵۰ تن`, `۵ تا ۱۵۰۰ گرم`, `قالب مشتری`, `کهریزک، تهران`) inside `<Grid columns={4} gap={3} className={styles.kpiGrid}>` (stepping to `2` cols `<= 56rem` and `2` cols on `360`/`390`px), followed by a concise `<Text as="p" size="sm" color="secondary">` preserving all verified `INJECTION_CAPABILITIES` facts (customer/Toranj polymer, no mold-making, formal proforma quote).
   - `/materials`: Render `MATERIAL_FAMILIES` inside `<Grid columns={5} gap={3} className={styles.familyGrid}>` (`5` cols `> 68rem`, `2` cols with `5th` card spanning `1 / -1` at `<= 68rem`, `1` col at `<= 38rem`), equal-height `<Card className={styles.familyCard}>` (`height: 100%`), bottom-aligned `<Link className={styles.familyCardLink}>`, and `.filterNav` bottom margin on the 6-button filter strip.
   - `/products`: Add `<Button href="/inquiry/product" variant="secondary" rel="nofollow" wrapLabel>` at the bottom of the wholesale highlights card.
4. **Inner `h1`, Hero Columns, `ArticleToc` & Comparison Tables (`Content.module.css`, `StrapiRichContent.tsx`, `articles/[slug]/page.tsx`)**:
   - Scope `.heading h1`, `.landingTitle`, `.detailHero h1` to `font-size: clamp(1.625rem, 2.6vw, 2.25rem); line-height: 1.4;` and `.sectionTitle` to `font-size: clamp(1.35rem, 2vw, 1.75rem);` so `h1 > h2 > h3` holds at every width without shrinking Home `#home-title`. Widen `.landingTitle` (`max-width: 24ch;`).
   - Set `.landingHero` columns to `minmax(0, 1.15fr) minmax(18rem, .85fr)` and `.detailHero` columns to `minmax(18rem, .85fr) minmax(0, 1.15fr)` (preserving DOM order: media first, copy second) with compact `.detailCopy` padding and `.detailMedia` `min-height: 0`.
   - Compact `ArticleToc` with `.tocCard` (`--astryx-card-padding: var(--space-4)`) and `<details open className={styles.tocDetails}>`.
   - In `articles/[slug]/page.tsx`, check if `item.bodyBlocks` contains any `heading` block; when true, pass `title=""` to `<StrapiRichContent>` and give the `<VStack as="section">` `aria-label="متن مقاله"`. Keep `"متن مقاله"` `h2` for legacy string `body` (`PreservedText`) or headingless Blocks.
   - In `StrapiRichContent.tsx`, detect `list` blocks where `>= 2` items share `>= 2` identical `"Label: "` headers separated by `" — "` and render them using Astryx `<Card padding={0} elevation="low" className={styles.tableWrap}>` + Astryx `<Table density="compact" dividers="grid" isStriped>` (`TableHeader`, `TableBody`, `TableRow`, `TableHeaderCell`, `TableCell`) — zero raw `<div>`s, built-in horizontal scroll containment inside `.tableWrap` / `.astryx-table-scroll-wrapper`.
5. **Nav Breakpoint & Hero Image Loading (`Navigation.module.css`, `(public)/page.tsx`, `page.module.css`, `SkeletonImage.tsx`, `DetailHeroMedia.tsx`)**:
   - Lower `@media (max-width: 72rem)` in `Navigation.module.css` to `@media (max-width: 63.9375rem)` (`< 1024px`) and add `@media (min-width: 64rem) and (max-width: 74rem)` tightening `.brandSub { display: none; }` and `TopNav` item spacing (`gap`/inline padding) so `1024px` and `1056px` stay on a single row (`< 100px`) with zero overflow.
   - Use static import `homeHeroBanner` in `app/(public)/page.tsx` with `placeholder="blur"`, `preload`, `loading="eager"`, `decoding="sync"`, `fetchPriority="high"`, and a tokenized gradient backdrop on `.campaignMedia`.
   - Add `showSkeleton?: boolean` (default `true`) on `SkeletonImage` and pass `showSkeleton={false}` from `DetailHeroMedia` when `fetchPriority="high"` so priority hero images do not flash `.mediaLoading` shimmer during SSR/hydration.

## Test Strategy & Rollback

- **Tests**: Update Vitest specs (`ContentPage.test.tsx`, `article-pages.test.tsx`, `service-pages.test.tsx`, `material-pages.test.tsx`, `page.test.tsx`, `navigation.test.tsx`) and Playwright E2E specs (`public-shell.spec.ts`, `public-content.spec.ts`, `public-content-variants.spec.ts`, plus `public-home-*.png` baseline snapshots).
- **Rollback**: All edits are purely presentational CSS/JSX in `frontend/`; reverting the M4 commit cleanly restores prior styling with zero database or API impact.
