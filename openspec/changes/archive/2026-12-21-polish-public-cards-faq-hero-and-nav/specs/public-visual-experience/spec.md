## MODIFIED Requirements

### Requirement: Consistent public visual language
The public header, footer, collection pages, detail pages, and feedback states SHALL share a coherent, distinctive responsive visual hierarchy and preserve all API-sourced titles, summaries, images, and metadata without fabricating content. Public catalog landing pages for products, injection molding services, and raw materials SHALL compose semantic copy, operable actions, and bounded supporting campaign media within a structured landing hero (`1.15fr` copy / `0.85fr` media on desktop), while detail heroes SHALL present balanced media-to-copy proportions (`0.85fr` media / `1.15fr` copy in DOM order). Multi-column collection and related-article `ContentCard` grids SHALL equalize card row heights (`height: 100%`), align card actions to the card bottom via `margin-block-start: auto`, use a `16:9` media footprint (`.cardMedia` and `.cardPlaceholder`), and preserve engineered specification badges and technical spec-sheet formatting without unverified ecommerce claims. Reassurance cards on detail pages SHALL strictly align with the domain offering: manufactured products focus on batch production, coloration, and quotation; injection services focus on CAD/mold inspection; materials focus on polymer datasheets.

#### Scenario: Public collection has one published item
- **WHEN** a public catalog responds with one published item
- **THEN** the page SHALL show a composed landing hero followed by one compact featured card that uses the available collection width without stretching the card body or leaving empty grid tracks

#### Scenario: Public collection has no published items
- **WHEN** a collection responds with no items
- **THEN** the page SHALL preserve the composed landing hierarchy and use the shared visual language to present the existing honest empty state, and MUST NOT substitute sample items

#### Scenario: Visitor opens a product detail
- **WHEN** a published product detail loads
- **THEN** its verified media, title, category, featured state, summary, description, specifications, gallery, and inquiry action SHALL appear in a clear catalog hierarchy without price or inventory claims

#### Scenario: Visitor activates an entry-page banner
- **WHEN** the visitor activates a products, injection-services, materials, or contact campaign banner
- **THEN** the browser SHALL navigate to the banner's declared in-page content target or approved inquiry destination

#### Scenario: Industrial catalog landing hero presentation
- **WHEN** a visitor loads the products, injection-molding, or materials catalog landing page
- **THEN** each page SHALL present a structured hero section featuring semantic Persian headings, clear value description, dedicated campaign visual, and direct dual actions for exploring the collection and submitting a technical inquiry

#### Scenario: Technical specification and fast-track reassurance presentation
- **WHEN** a visitor views any catalog item detail page
- **THEN** the specifications section SHALL render technical parameters in an engineered tabular format with monospaced LTR formatting for units, accompanied by a domain-accurate B2B fast-track reassurance card (distinguishing factory-manufactured goods from client mold services) linked to the relevant inquiry route

### Requirement: Prioritized LCP hero media and GPU-composited loading skeletons
The public home hero image SHALL use static asset importing with `placeholder="blur"`, `preload`, `loading="eager"`, `decoding="sync"`, and `fetchPriority="high"`, and MUST NOT lazy-load, while priority detail hero images (`fetchPriority="high"`) SHALL render immediately without an initial `.mediaLoading` shimmer overlay. Capability card images SHALL declare accurate natural `width` and `height` dimensions matching their source assets. Lazy card image loading skeletons (`.mediaLoading`) SHALL animate only GPU-composited properties (`opacity` or `transform`) rather than `background-position` and SHALL respect `prefers-reduced-motion: reduce`.

#### Scenario: Visitor loads the public home page on a constrained mobile network
- **WHEN** the home page renders its primary campaign hero artwork and three capability banners at 360, 390, 768, or 1280 pixels
- **THEN** the campaign hero `<img>` SHALL expose `fetchpriority="high"` without `loading="lazy"`
- **AND** each capability banner `<img>` SHALL declare its true natural `width` and `height` attributes (`1122x1402` for injection services and materials, `1200x1200` for spice dispenser).

#### Scenario: Lazy card media waits to load
- **WHEN** a `SkeletonImage` inside `ContentCard` is awaiting load with `.mediaLoading`
- **THEN** its keyframe animation SHALL animate `opacity` rather than `background-position`
- **AND** when `prefers-reduced-motion: reduce` is active, the loading animation SHALL be disabled.

## ADDED Requirements

### Requirement: Compact FAQ Accordion
Frequently asked questions rendered by `ArticleFaq` across `/products`, `/injection-molding`, `/materials`, `/materials/family/[slug]`, and `/articles/[slug]` SHALL use semantic `<details>` and `<summary>` disclosure elements with the first item expanded by default, a `>= 44px` (`var(--control-min-height)`) touch target on `<summary>`, tokenized `+`/`−` state indicators, visible keyboard focus treatment, and `>= 4.5:1` text contrast in both Light and Dark themes.

#### Scenario: Visitor interacts with the FAQ accordion in either theme
- **WHEN** a visitor views `/products`, `/injection-molding`, `/materials`, `/materials/family/[slug]`, or `/articles/[slug]` at `360`, `390`, `768`, or `1280` pixels in Light or Dark theme
- **THEN** the first FAQ `<details>` item is expanded while subsequent items start collapsed
- **AND** each `<summary>` has at least `44px` height and toggles its answer cleanly via pointer or keyboard without page-level horizontal overflow.

### Requirement: Balanced Landing KPI and Polymer Family Grids
The `/injection-molding` landing page SHALL present its verified capabilities (`۸۰ تا ۴۵۰ تن`, `۵ تا ۱۵۰۰ گرم`, `قالب مشتری`, `کهریزک، تهران`) as 4 scannable Astryx KPI `<Card>`s in a responsive `<Grid>` alongside a concise verified cooperation note preserving all required facts (customer/Toranj polymer, no mold-making, formal proforma quote). The `/materials` landing page SHALL display the 5 polymer families in a balanced responsive `<Grid>` (`5` columns above `68rem`, `2` columns with the 5th card spanning the row at or below `68rem`, `1` column at or below `38rem`) with equal-height cards, bottom-aligned family links, and clear spacing beneath the polymer filter buttons. The `/products` wholesale highlights card SHALL include an accessible inquiry CTA button.

#### Scenario: Visitor scans landing capability KPIs and polymer family grids
- **WHEN** a visitor loads `/injection-molding`, `/materials`, or `/products` at `360`, `390`, `768`, or `1280` pixels
- **THEN** `/injection-molding` renders 4 aligned KPI cards plus the verified non-mold-making and proforma note
- **AND** `/materials` renders 5 equal-height polymer family cards with bottom-aligned links and zero orphan desktop row slots
- **AND** `/products` exposes an inquiry CTA action inside the wholesale highlights card.

### Requirement: Scaled Inner Page Heading and BiDi Card Clamp
Inner collection and detail `h1` headings (`.heading h1`, `.landingTitle`, `.detailHero h1`) SHALL scale via `clamp(1.625rem, 2.6vw, 2.25rem)` with `line-height: 1.4` (`26px–36px`) while `.sectionTitle` (`h2`) scales via `clamp(1.35rem, 2vw, 1.75rem)` (`21.6px–28px`) so `h1 > h2 > h3` holds at every viewport without altering the Home `#home-title` scale. Card titles and summaries in `ContentCard` SHALL clamp to two lines (`maxLines={2}` without truncation tooltips), and short ASCII/LTR technical codes (`<= 24` characters, such as `PA66-GF30`) inside Persian RTL card summaries SHALL be isolated in `<bdi dir="ltr">` with `white-space: nowrap` so line-clamping never splits or reverses them.

#### Scenario: Inner headings and BiDi-safe card summaries render at all viewports
- **WHEN** inner collection or detail pages and related-article cards render at `360`, `390`, `768`, or `1280` pixels
- **THEN** inner `h1` computed font-size stays within `26px` to `36px` and remains strictly larger than section `h2` headings
- **AND** technical codes such as `PA66-GF30` remain wrapped in `<bdi dir="ltr">` and display intact without reversed `-66...` artifacts.
