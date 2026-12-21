# Tasks: Polish Public Cards, FAQ Accordion, Landing Grids, Inner Hero/TOC & Nav Breakpoint

## 1. OpenSpec & Pre-Existing Diff Preservation
- [x] 1.1 Verify `git diff` on dirty files (`ContentPage.tsx`, `public-visual-experience/spec.md`, `injection-molding/page.tsx`, `products/page.tsx`) and preserve all prior edits.
- [x] 1.2 Author `proposal.md`, `design.md`, `tasks.md`, and delta specs under `openspec/changes/polish-public-cards-faq-hero-and-nav/specs/` and pass `openspec validate polish-public-cards-faq-hero-and-nav --strict`.

## 2. Cards, Media Ratio, BiDi & Inner Typography/Hero CSS (`Content.module.css`, `ContentPage.tsx`)
- [x] 2.1 Remove `align-self: start;` from `.card`, add `height: 100%;`, keep `.cardLink` `margin-block-start: auto;`, switch `.cardMedia` and `.cardPlaceholder` (including mobile breakpoints) to `aspect-ratio: 16 / 9`, update `.cardTitle` scale (`clamp(1rem, 1.4vw, 1.125rem)`), and add `.ltrInline` BiDi isolation token style.
- [x] 2.2 In `ContentPage.tsx`, add `maxLines={2} hasTruncateTooltip={false}` on card title `<Heading>` and summary `<Text>`, and wrap short ASCII/LTR codes (`<= 24` chars, e.g. `PA66-GF30`, `PA66 GF30`, `3M-90`, `ABS+PC`, `ISO 9001`, skipping URLs) in `<bdi dir="ltr" className={styles.ltrInline}>` on both card `title` and `summary` while preserving `image.thumbnailUrl ?? image.url`.
- [x] 2.3 Scale inner/detail `h1` (`.heading h1`, `.landingTitle`, `.detailHero h1`) to `clamp(1.625rem, 2.6vw, 2.25rem); line-height: 1.4;`, scale `.sectionTitle` to `clamp(1.35rem, 2vw, 1.75rem);`, widen `.landingTitle`, rebalance `.landingHero` (`1.15fr` / `0.85fr`) and `.detailHero` (`0.85fr` / `1.15fr`), and reduce excess `.detailCopy`/`.detailMedia` padding/min-height.

## 3. Compact FAQ Accordion, Article TOC, Duplicate Heading Removal & Comparison Table (`StrapiRichContent.tsx`, `articles/[slug]/page.tsx`)
- [x] 3.1 Convert `ArticleFaq` to semantic `<details className={styles.faqItem} open={idx === 0}>` + `<summary className={styles.faqSummary}>` with `min-block-size: var(--control-min-height)`, `+`/`−` indicator, tokenized focus-visible ring, and `>= 4.5:1` Light/Dark contrast.
- [x] 3.2 Compact `ArticleToc` with `.tocCard` padding and collapsible `<details open className={styles.tocDetails}>`.
- [x] 3.3 Omit duplicate visible `"متن مقاله"` `h2` in `articles/[slug]/page.tsx` when `bodyBlocks` already contains headings (setting `aria-label="متن مقاله"` on `<VStack as="section">`), while retaining `"متن مقاله"` `h2` for legacy string `body`.
- [x] 3.4 Render structured `"Label: value — Label2: value2"` comparison lists in `StrapiRichContent.tsx` inside Astryx `<Card>` + `<Table>` (`.tableWrap`) with contained horizontal scroll and zero page overflow.

## 4. Landing Pages (`/injection-molding`, `/materials`, `/products`)
- [x] 4.1 Replace `/injection-molding` capability list card with 4 scannable KPI `<Card>`s in an Astryx `<Grid>` (`۸۰ تا ۴۵۰ تن`, `۵ تا ۱۵۰۰ گرم`, `قالب مشتری`, `کهریزک، تهران`) plus a concise note preserving all verified `INJECTION_CAPABILITIES` facts, while preserving `generateMetadata` and JSON-LD.
- [x] 4.2 Update `/materials` polymer family grid to a balanced 5-column responsive `<Grid>` (`5` cols `> 68rem`, `2` cols + spanning 5th card `<= 68rem`, `1` col `<= 38rem`) with `height: 100%` cards, bottom-aligned `<Link>`s, and `.filterNav` spacing below the 6-button filter bar.
- [x] 4.3 Add bottom inquiry CTA `<Button href="/inquiry/product" variant="secondary" rel="nofollow" wrapLabel>` on `/products` wholesale highlights card while preserving `generateMetadata` and JSON-LD.

## 5. Desktop Nav Breakpoint & Hero Image Loading (`Navigation.module.css`, `page.tsx`, `page.module.css`, `SkeletonImage.tsx`, `DetailHeroMedia.tsx`)
- [x] 5.1 Lower `@media (max-width: 72rem)` in `Navigation.module.css` to `@media (max-width: 63.9375rem)` (`< 1024px`) and tune `64rem–76rem` header spacing/subtext so `1024px`, `1056px`, and `1280px` stay single-row (`header.height < 100px`) with zero overflow.
- [x] 5.2 Switch Home Hero `<Image>` in `(public)/page.tsx` to static import with `placeholder="blur"`, `preload`, `loading="eager"`, `decoding="sync"`, `fetchPriority="high"`, and subtle tokenized gradient backdrop on `.campaignMedia`.
- [x] 5.3 Add `showSkeleton?: boolean` to `SkeletonImage` and pass `showSkeleton={false}` from `DetailHeroMedia` for `fetchPriority="high"` hero images to prevent initial SSR `.mediaLoading` flash.

## 6. Unit Tests, Playwright E2E & Verification Gates
- [x] 6.1 Update and expand Vitest tests (`ContentPage.test.tsx`, `page.test.tsx`, `article-pages.test.tsx`, `service-pages.test.tsx`, `material-pages.test.tsx`, `product-pages.test.tsx`, `navigation.test.tsx`).
- [x] 6.2 Update Playwright E2E specs (`public-shell.spec.ts`, `public-content.spec.ts`, `public-content-variants.spec.ts`) and add `public-m4-polish.spec.ts` (`360x800`, `390x844`, `768x1024`, `1024`/`1056` nav, `1280x800`, Light + Dark); update `public-home-*.png` snapshots.
- [x] 6.3 Pass sequentially: `openspec validate polish-public-cards-faq-hero-and-nav --strict`, `pnpm check:architecture`, `pnpm lint`, `pnpm typecheck`, `VITEST_MAX_WORKERS=1 pnpm -r --workspace-concurrency=1 test`, `pnpm build`, and M4 Playwright E2E verification.
