## ADDED Requirements

### Requirement: Three-line verified competitor analysis documentation
The repository SEO documentation in `docs/seo/competitor-analysis.md` SHALL cover all three approved Toranj Plastic business lines (contract injection molding, polymer raw materials, and factory-direct wholesale catalog products) with exact verified public URLs, explicit inspection dates, and factual observations derived directly from public pages or verified repository sources. Similarly named external companies MUST be disambiguated rather than conflated.

#### Scenario: Competitor documentation covers Line 3 and supplementary Line 1 and 2 entities
- **WHEN** a maintainer audits `docs/seo/competitor-analysis.md` for Issue `#26`
- **THEN** the document SHALL include direct public observations dated `2026-12-21` with exact URLs for Line 3 competitors (`هوم‌کت`, `لیمون`, `پلاستیک ناصر`) and supplementary Line 1 and 2 competitors (`دقیق‌سازان پیشرو`, `پویا پلاست`, `بهزادی پلاستیک`, `صنایع پلیمری متین`, `پلی ماد`, and disambiguated `سپنتا پلیمر` entities)
- **AND** it SHALL compare Line 3 wholesale positioning against Toranj's verified `/products` and `/inquiry/product` B2B catalog capabilities without inventing ecommerce, pricing, traffic, or sales figures

#### Scenario: Automated HTTP check encounters anti-bot challenge
- **WHEN** a public competitor domain returns an anti-bot or WAF challenge to raw HTTP clients (such as `.wgchallenge` on `homeket.co`)
- **THEN** the analysis SHALL record the observed inspection method and any limitation honestly without fabricating unobserved markup or metrics

### Requirement: Zero-fabrication keyword and Search Console audit tracking
`docs/seo/keyword-map.md` SHALL NOT contain estimated or fabricated search volumes, keyword difficulty, CPC, impressions, clicks, CTR, or average positions. When Google Search Console (`Performance -> Queries & Pages`) or Google Keyword Planner exports are unavailable in the workspace, every unpopulated metric cell and CTR-driven meta-tuning step SHALL remain explicitly marked as `Blocked` alongside an operator extraction protocol.

#### Scenario: External GSC and Keyword Planner exports are unavailable
- **WHEN** no verified Google Search Console or Google Keyword Planner export exists for Issue `#26`
- **THEN** `docs/seo/keyword-map.md` SHALL mark rows `1` through `32` and Section 3 extraction/CTR-tuning steps as `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner`
- **AND** zero numeric SEO performance or volume estimates SHALL be introduced

### Requirement: Owner-verified industrial directory and local profile readiness checklist
Repository SEO documentation SHALL record a pre-submission checklist for Iranian industrial directories (`wikiplast.ir/register`) and the Kahrizak Google Business Profile using only repository-verified NAP and business-line facts (`toranjplastic.ir`, Kahrizak address from `jsonld.ts`, verified sales/support phone numbers, emails, and business hours from `contact/page.tsx`). External execution MUST remain marked `Blocked` when owner credentials, SMS OTP, payment, approved factory photos, or unverified company fields (such as establishment year or verified Google Maps URL) are missing, and `hasMap` MUST remain omitted from schema output until verified.

#### Scenario: Directory registration or GBP verification lacks owner inputs
- **WHEN** `wikiplast.ir/register` requires mobile SMS OTP, establishment year, and fee payment, or the Kahrizak Google Maps pin lacks owner verification and approved photos
- **THEN** `docs/seo/competitor-analysis.md` SHALL mark those external actions as `Blocked` with the exact missing prerequisites
- **AND** unverified establishment years, placeholder map links, or unapproved photo claims SHALL NOT be published

### Requirement: OpenSpec completion hold for externally blocked SEO issues
While external acceptance criteria for Issue `#26` (real GSC/Keyword Planner exports, GSC-based CTR tuning, live directory submission, and Google Maps pin management) remain `Blocked`, the OpenSpec change SHALL keep those tasks unchecked with `[BLOCKED: ...]` annotations and SHALL NOT be archived, committed, or pushed.

#### Scenario: External blockers remain open after repo documentation updates
- **WHEN** all verifiable repository documentation updates pass strict OpenSpec validation and workspace checks while external exports and credentials remain unavailable
- **THEN** `tasks.md` SHALL mark only the verified repository and validation tasks complete (`[x]`) and leave externally blocked tasks unchecked (`[ ]`) with explicit blocker reasons
- **AND** `openspec archive`, `git commit`, and `git push` SHALL NOT be executed
