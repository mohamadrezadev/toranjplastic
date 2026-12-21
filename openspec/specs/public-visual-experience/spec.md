# public-visual-experience Specification

## Purpose
TBD - created by archiving change redesign-public-and-auth-experience. Update Purpose after archive.
## Requirements
### Requirement: Useful public home page
The home page SHALL present Toranj Plastic as a product, injection-service, and material inquiry platform, with the approved wide campaign artwork, core manufacturing capabilities, latest published technical articles from Strapi CMS, and clear, semantic, keyboard-operable links to products and inquiry. It MUST NOT display engineering status, fabricated products, prices, inventory, contact details, certifications, capacity, or delivery promises.

#### Scenario: Visitor opens the home page
- **WHEN** the home page loads
- **THEN** the visitor SHALL see the approved Toranj Plastic campaign artwork and operable paths to products and inquiry without unapproved business claims

#### Scenario: Banner text is rasterized
- **WHEN** the supplied home artwork contains rendered headings or button labels
- **THEN** the page SHALL retain a semantic heading and real focusable links so the artwork is not the only source of meaning or interaction

#### Scenario: Latest articles available in CMS
- **WHEN** Strapi CMS returns published articles
- **THEN** the home page SHALL render up to 3 latest published article cards showing approved title, summary, publication date, and link to the article detail, along with a link to the full articles catalog

#### Scenario: CMS is unreachable or returns no articles
- **WHEN** Strapi CMS is unreachable, times out, or returns an empty article list
- **THEN** the home page SHALL render cleanly without crashing or displaying errors, presenting an honest fallback or omitting empty article cards without fabricating mock articles

#### Scenario: B2B inquiry fast-track workflow
- **WHEN** the visitor navigates the home page
- **THEN** the page SHALL display the multi-step inquiry workflow (specifications submission, engineering review, formal quotation) with an accessible action directing the visitor to `/inquiry`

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

### Requirement: Responsive and accessible public pages
Public pages and campaign media SHALL remain Persian RTL, keyboard operable, readable in light and dark themes, and free of unintended horizontal scrolling at widths 360, 390, 768, and 1280 pixels. Campaign media MUST remain bounded inside its landing composition, and card and detail content MUST wrap without overlap, distortion, or artificial viewport-height gaps.

#### Scenario: Visitor uses a required viewport
- **WHEN** the product landing, list, or detail page is opened in either theme at a required width
- **THEN** the landing content, media, cards, metadata, inquiry actions, specifications, and feedback SHALL remain legible and usable without overlap, clipping, distortion, repeated campaign dominance, excessive empty card height, unused sparse grid tracks, or horizontal page scrolling

#### Scenario: Visitor navigates the catalog with a keyboard
- **WHEN** focus reaches landing, card, pagination, or inquiry actions
- **THEN** every action SHALL expose a visible focus treatment and an accessible Persian name

#### Scenario: Keyboard focus reaches a campaign action
- **WHEN** a visitor tabs to an interactive campaign banner or home action
- **THEN** the action SHALL expose a visible focus treatment and an accessible Persian name

### Requirement: Semantic and non-repeating home campaign
The public home page SHALL render its Persian heading, description, and product and inquiry actions as semantic HTML that is the only visible source of campaign copy and interaction at widths 360, 390, 768, and 1280 pixels. Supporting artwork MUST NOT cause rasterized headings or button labels to repeat, dominate, or replace the semantic content.

#### Scenario: Visitor opens the home campaign on mobile
- **WHEN** the home page is rendered at 360 or 390 pixels
- **THEN** the visitor SHALL see one campaign heading, one description, and one operable set of product and inquiry actions without repeated rasterized campaign copy

#### Scenario: Visitor uses campaign actions with a keyboard
- **WHEN** keyboard focus reaches either campaign action at any required viewport
- **THEN** the action SHALL expose a visible focus treatment, an accessible Persian name, and the approved destination

### Requirement: Adaptive public-home content composition
The public home page SHALL use a continuous one-, two-, and three-column responsive composition appropriate to available width. Capability cards, article cards, media, and the closing action SHALL retain natural height and balanced proximity without unused sparse tracks, excessive card stretching, or a one-pixel breakpoint causing a disproportionate layout jump.

#### Scenario: Visitor opens the home page on a tablet
- **WHEN** the viewport is 768 pixels wide
- **THEN** capability cards SHALL use the tablet composition rather than oversized single-column cards and SHALL remain readable without horizontal scrolling

#### Scenario: Viewport crosses a responsive breakpoint
- **WHEN** the same page is measured immediately below and above a layout breakpoint
- **THEN** card count, width, and document height SHALL transition to the adjacent composition without jumping directly from one oversized column to three compressed columns

#### Scenario: Latest articles contain one or two items
- **WHEN** the home page receives fewer than three published articles
- **THEN** the article cards SHALL use balanced available width without rendering obvious empty grid tracks or fabricating filler content

### Requirement: Theme-integrated public media composition
Public home artwork and card media SHALL render inside bounded, theme-aware surfaces with stable aspect ratios. The interface MUST NOT recolor verified product media, and semantic copy and actions SHALL remain usable before lazy media finishes loading.

#### Scenario: Bright media is rendered in dark theme
- **WHEN** an image with a bright background is shown in a dark-theme card
- **THEN** the image SHALL appear inside an intentional bounded media surface without visually breaking the card or changing the verified image colors

#### Scenario: Card image is not yet loaded
- **WHEN** lazy media is pending or unavailable
- **THEN** the card SHALL retain a stable footprint and its title, description, and action SHALL remain readable and operable

### Requirement: RTL gallery carousels use outward-pointing arrows and mobile detail media hugs image height
Public detail carousels (`DetailHeroMedia`, `InteractiveGallery`) SHALL render explicit outward-pointing SVG chevrons that are immune to Unicode Bidi mirroring in `dir="rtl"`, and `.detailMedia` SHALL avoid rigid tall `min-height` gaps on mobile (`360px`, `390px`).

#### Scenario: Visitor browses multi-image gallery in Persian RTL
- **WHEN** a visitor views a product, service, or material with multiple images at `360`, `390`, `768`, or `1280` px
- **THEN** the inline-start (right) previous button renders a right-pointing SVG chevron and the inline-end (left) next button renders a left-pointing SVG chevron
- **AND** clicking either button cycles through all images cleanly.

#### Scenario: Visitor views landscape article hero image on mobile
- **WHEN** a visitor opens an article detail page at `360x800` or `390x844`
- **THEN** `.detailMedia` uses `min-height: 0` so the landscape cover image renders without excessive empty gray bands above or below.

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

### Requirement: Distinct accessible names for card detail actions
Every `ContentCard` detail link (`مشاهده جزئیات`) SHALL expose an accessible Persian name that includes the item's title while preserving the visible Persian text (`مشاهده جزئیات ←`) and RTL reading order at 360, 390, 768, and 1280 pixels.

#### Scenario: Multiple cards appear in a collection or home articles band
- **WHEN** two or more `ContentCard` components render with different titles and destinations
- **THEN** each card's detail link SHALL remain visibly labeled `مشاهده جزئیات ←`
- **AND** its accessible name SHALL be `مشاهده جزئیات <title>` so assistive technology and accessibility audits distinguish every destination.

### Requirement: Optimized Static Banner Asset Budget
Static raster banner assets under `frontend/public/branding/banners/` used in homepage cards (including `materials.webp`) MUST be sized and compressed appropriately (< 40 KB for `materials.webp`) so cold-load card images remain lightweight across mobile (`360px`, `390px`) and desktop (`768px`, `1280px`) viewports.

#### Scenario: Verifying materials.webp asset weight
- **WHEN** `frontend/public/branding/banners/materials.webp` is inspected on disk
- **THEN** its file size is under `40 KB` (`40960` bytes) and it remains a valid WebP image.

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

