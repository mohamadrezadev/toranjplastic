## MODIFIED Requirements

### Requirement: Desktop public navigation
At desktop width (`>= 64rem` / `1024px`), the public header SHALL provide valid destinations for خانه، محصولات، خدمات تزریق، تأمین مواد اولیه، مقالات، درباره ما، and تماس با ما, plus distinct «استعلام قیمت» and «ورود / ثبت‌نام» actions on a single non-wrapping row (`header.height < 100px`) without horizontal overflow, collapsing to the mobile navigation drawer only below `64rem` (`max-width: 63.9375rem`).

#### Scenario: Desktop navigation is rendered
- **WHEN** the viewport supports the desktop header layout (`1024px`, `1056px`, or `1280px`)
- **THEN** all approved navigation items SHALL be visible on a single row (`header.height < 100px`), keyboard operable, without horizontal overflow, and identify the current page where applicable

#### Scenario: Destination is not implemented
- **WHEN** a planned route does not yet have a valid destination
- **THEN** the shell MUST NOT expose a broken or placeholder link for that route
