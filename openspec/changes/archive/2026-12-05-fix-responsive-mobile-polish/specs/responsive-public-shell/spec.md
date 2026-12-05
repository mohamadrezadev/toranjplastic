## ADDED Requirements

### Requirement: Mobile and tablet navigation drawer exposes global site search
The public mobile navigation drawer SHALL include a direct link to `/search` (`جست‌وجو`) so users at `360px`, `390px`, and `768px` have search parity with the `1280px` desktop header.

#### Scenario: Visitor opens mobile navigation drawer at 360px or 768px
- **WHEN** a visitor opens the mobile navigation drawer on any public page at `360x800`, `390x844`, or `768x1024`
- **THEN** a `جست‌وجو` link pointing to `/search` is visible and keyboard-accessible inside the drawer
- **AND** selecting it closes the drawer and navigates to `/search`.
