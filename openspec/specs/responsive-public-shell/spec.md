## Purpose

Define the Persian RTL public application shell, responsive navigation, approved-content boundary, and indexing behavior.
## Requirements
### Requirement: Persian RTL public layout
The public application shell SHALL declare Persian language and right-to-left direction at the document level and SHALL provide a shared content container that preserves RTL reading order across mobile, tablet, and desktop layouts.

#### Scenario: Public page uses the shared shell
- **WHEN** a public route renders inside the application layout
- **THEN** its header, main content, breadcrumb region, and footer SHALL inherit Persian RTL behavior without route-specific direction overrides

### Requirement: Desktop public navigation
At desktop width (`>= 64rem` / `1024px`), the public header SHALL provide valid destinations for خانه، محصولات، خدمات تزریق، تأمین مواد اولیه، مقالات، درباره ما، and تماس با ما, plus distinct «استعلام قیمت» and «ورود / ثبت‌نام» actions on a single non-wrapping row (`header.height < 100px`) without horizontal overflow, collapsing to the mobile navigation drawer only below `64rem` (`max-width: 63.9375rem`).

#### Scenario: Desktop navigation is rendered
- **WHEN** the viewport supports the desktop header layout (`1024px`, `1056px`, or `1280px`)
- **THEN** all approved navigation items SHALL be visible on a single row (`header.height < 100px`), keyboard operable, without horizontal overflow, and identify the current page where applicable

#### Scenario: Destination is not implemented
- **WHEN** a planned route does not yet have a valid destination
- **THEN** the shell MUST NOT expose a broken or placeholder link for that route

### Requirement: Mobile navigation drawer
At narrow widths, the public shell SHALL replace the desktop navigation list with an accessible menu control and RTL drawer or equivalent compact navigation. The menu SHALL manage focus, expose expanded state, and close predictably.

#### Scenario: User opens and closes the mobile menu
- **WHEN** the user activates the menu control with pointer or keyboard
- **THEN** the control SHALL expose its expanded state, focus SHALL move into the menu, Escape SHALL close it, and focus SHALL return to the trigger

#### Scenario: Background is unavailable while menu is open
- **WHEN** a modal mobile drawer is open
- **THEN** background interactive content SHALL not receive pointer or keyboard interaction

### Requirement: Approved-content footer
The public footer SHALL provide primary navigation and legal links, but company phone, email, address, social accounts, certification, and industrial claims MUST appear only after explicit content approval.

#### Scenario: Contact information is not approved
- **WHEN** the public shell is rendered before verified contact content is available
- **THEN** the footer SHALL use a clearly identified placeholder or omit the contact field and MUST NOT copy values from unverified legacy material

### Requirement: Breadcrumb pattern
The public shell SHALL provide a Persian RTL breadcrumb pattern for nested public pages. The current page SHALL be represented as current location rather than an actionable duplicate link.

#### Scenario: Product detail page renders breadcrumbs
- **WHEN** a nested detail route supplies its hierarchy
- **THEN** the breadcrumb SHALL expose the ordered hierarchy, valid links for ancestors, and `aria-current="page"` for the current Persian page title

### Requirement: Required responsive viewports
The public shell SHALL be visually and functionally verified at 360, 390, 768, and 1280 pixel viewport widths. It MUST prevent unintended horizontal scrolling, preserve readable content order, and maintain usable touch targets.

#### Scenario: Shell is tested at a required viewport
- **WHEN** automated or manual visual verification runs at any required width
- **THEN** header, main content, feedback surfaces, and footer SHALL fit the viewport without clipping, overlap, or unintended horizontal page scrolling

#### Scenario: Long Persian or LTR content is rendered
- **WHEN** navigation, breadcrumb, URL, email, or identifier content exceeds its normal length
- **THEN** the shell SHALL wrap, truncate with an accessible full value, or use controlled local scrolling without forcing page-level horizontal scrolling

### Requirement: Public-shell indexing boundary
The shell SHALL provide indexable metadata for approved public home, collection, detail, article, and managed-content routes and `noindex` metadata for unapproved placeholders, errors, not-found pages, authentication, account, inquiry, customer portal, and admin surfaces. Metadata MUST NOT be used as an access-control mechanism.

#### Scenario: Approved public route is active
- **WHEN** approved public content and route metadata are available
- **THEN** the page SHALL allow indexing and following and SHALL expose its canonical route

#### Scenario: Placeholder foundation page is active
- **WHEN** a public route remains a placeholder or its content is not approved
- **THEN** the page SHALL remain `noindex` and `nofollow`

#### Scenario: Private surface later adopts shared primitives
- **WHEN** an authentication, account, inquiry, portal, or admin route uses the shared design system
- **THEN** that route SHALL remain `noindex` and protected by server-side authorization independently of UI visibility

### Requirement: Version-one public actions exclude ecommerce
The public shell MUST NOT expose cart, checkout, online payment, confirmed live inventory, or automatic injection-price actions.

#### Scenario: Primary commercial call to action is rendered
- **WHEN** the shell presents a commercial CTA
- **THEN** it SHALL direct the user toward inquiry or approved contact behavior without implying purchase completion, guaranteed stock, or a binding automatic price

### Requirement: Inquiry and account actions use the authenticated customer flow
The public shell's commercial inquiry actions SHALL link to the implemented inquiry selection flow, and the account action SHALL lead to the private customer portal for authenticated accounts or the existing login flow for unauthenticated visitors. These destinations MUST NOT imply checkout, confirmed availability, automatic pricing, or a public account surface.

#### Scenario: Visitor activates an inquiry action
- **WHEN** a visitor activates a public «استعلام قیمت» or eligible catalog inquiry action
- **THEN** the application SHALL route through authentication as needed and continue to the private inquiry flow without exposing private content publicly

#### Scenario: Authenticated customer activates the account action
- **WHEN** an authenticated customer follows the account destination
- **THEN** the application SHALL show the private `noindex` and `no-store` customer portal rather than a provisional page

### Requirement: Continuous public-shell responsive transitions
The public shell and public-home composition SHALL use an explicit tablet layout between narrow mobile and wide desktop presentations. At 360, 390, 768, and 1280 pixels and immediately adjacent to layout breakpoints, the shell MUST preserve Persian RTL reading order, touch targets, card proportions, and page width without abrupt one-column-to-three-column transitions.

#### Scenario: Shell is rendered at the tablet width
- **WHEN** the viewport is 768 pixels wide
- **THEN** the header, main content, card grids, feedback surfaces, and footer SHALL use a proportionate tablet composition without oversized media or unintended horizontal scrolling

#### Scenario: Shell is rendered next to a breakpoint
- **WHEN** an automated check renders the page one pixel below and one pixel above a responsive breakpoint
- **THEN** neither render SHALL introduce clipping, overlap, page-level horizontal scrolling, or a disproportionate jump in card height and document length

### Requirement: Compact and accessible mobile footer
At mobile widths the public footer SHALL keep approved brand and primary contact information directly visible while presenting lower-priority navigation groups in compact semantic disclosures. Footer content MUST remain available without fabricated values, JavaScript-only access, or loss of keyboard operability.

#### Scenario: Visitor scans the footer on mobile
- **WHEN** the public footer is rendered at 360 or 390 pixels
- **THEN** brand and approved primary contact information SHALL appear before compact navigation groups and legal links without a four-column stack being reproduced as four permanently expanded long sections

#### Scenario: Keyboard user expands a footer group
- **WHEN** focus reaches a collapsed footer navigation summary and the user activates it
- **THEN** the group SHALL expose its expanded state and reveal valid links in Persian RTL order while preserving local LTR formatting for phone, email, URL, or identifiers

#### Scenario: JavaScript is unavailable
- **WHEN** the public footer renders without client-side JavaScript
- **THEN** essential approved contact and legal information SHALL remain readable and navigation content SHALL remain reachable through native semantic behavior

### Requirement: Mobile and tablet navigation drawer exposes global site search
The public mobile navigation drawer SHALL include a direct link to `/search` (`جست‌وجو`) so users at `360px`, `390px`, and `768px` have search parity with the `1280px` desktop header.

#### Scenario: Visitor opens mobile navigation drawer at 360px or 768px
- **WHEN** a visitor opens the mobile navigation drawer on any public page at `360x800`, `390x844`, or `768x1024`
- **THEN** a `جست‌وجو` link pointing to `/search` is visible and keyboard-accessible inside the drawer
- **AND** selecting it closes the drawer and navigates to `/search`.

