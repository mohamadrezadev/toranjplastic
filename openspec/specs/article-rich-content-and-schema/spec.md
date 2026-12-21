# article-rich-content-and-schema Specification

## Purpose
TBD - created by archiving change upgrade-article-rich-content-and-schema. Update Purpose after archive.
## Requirements
### Requirement: Strapi Author and Article schema extensions
Strapi SHALL define an `Author` content type (`api::author.author`) supporting organizational and individual authors/technical reviewers, and `Article` SHALL use `type: "blocks"` for `body` alongside `author`, `technicalReviewer`, `faq`, `references`, `relatedLinks`, `contentType`, `expertiseLevel`, `primaryKeyword`, `searchIntent`, and `reviewedAt`.

#### Scenario: Author supports organizational default and future named authors
- **WHEN** an `Author` entry is created with `isOrganizational: true` and `name: "تیم فنی ترنج پلاستیک"` or with a real author's `name` and `roleTitle`
- **THEN** it can be linked to `Article.author` and `Article.technicalReviewer` without schema changes

### Requirement: Safe Strapi Blocks rendering and automatic TOC
The frontend SHALL safely render Strapi Blocks JSON (`paragraph`, `heading` H2/H3, `list`, `quote`, `code`, `image`, `link`, and inline formatting) without `dangerouslySetInnerHTML`, sanitize link/image URLs, and generate a Table of Contents (`ArticleToc`) with stable anchor IDs when at least two headings exist. When Strapi Blocks already contains headings, the article detail page SHALL omit the redundant visible `"متن مقاله"` level-two heading (keeping `aria-label="متن مقاله"` on the body section), while preserving the visible `"متن مقاله"` heading for legacy plain-string bodies.

#### Scenario: Strapi Blocks headings generate TOC and stable anchors
- **WHEN** an article `body` contains two or more Strapi `heading` blocks (level 2 or 3)
- **THEN** `ArticleToc` renders navigation links pointing to each heading's deterministic `id` anchor and each heading element renders with that `id`
- **AND** the article body section exposes `aria-label="متن مقاله"` without duplicating a visible `"متن مقاله"` `h2` directly above the article's first Strapi heading.

#### Scenario: Unsafe URLs in Blocks links are neutralized
- **WHEN** a Strapi Blocks `link` node contains `javascript:alert(1)` or `data:text/html,...`
- **THEN** the renderer does not emit an executable `href` attribute

#### Scenario: Legacy string body remains compatible
- **WHEN** an article record has a plain string `body` instead of Blocks JSON
- **THEN** the renderer safely renders its paragraphs with the visible `"متن مقاله"` heading without throwing

### Requirement: Conditional FAQPage JSON-LD and References
The article detail page SHALL render `ArticleFaq` and `FAQPage` JSON-LD only when `article.faq` has at least one item, and SHALL render `ArticleReferences` only when `article.references` has at least one item.

#### Scenario: Article with FAQ items emits FAQPage JSON-LD
- **WHEN** `article.faq` contains valid `{ question, answer }` items
- **THEN** both the visible FAQ section and a `FAQPage` JSON-LD script are rendered

#### Scenario: Article without FAQ items omits FAQPage JSON-LD
- **WHEN** `article.faq` is empty
- **THEN** neither the FAQ section nor `FAQPage` JSON-LD is rendered

### Requirement: Compact Collapsible TOC and Comparison List Tables
`ArticleToc` SHALL render inside a compact collapsible `<details open>` panel with reduced card padding. Structured Strapi `list` blocks whose items share at least two identical `"Label: value"` pairs separated by `" — "` SHALL render as a semantic Astryx `<Table>` inside a bounded container (`.tableWrap`) whose horizontal scroll remains local to the table without causing page-level horizontal overflow at `360`, `390`, `768`, or `1280` pixels.

#### Scenario: Structured comparison list renders as a bounded table
- **WHEN** a Strapi `list` block contains two or more items with matching `"Label: value — Label2: value2"` columns
- **THEN** the renderer outputs an accessible semantic table with column headers and rows inside `.tableWrap`
- **AND** the surrounding page has zero unintended horizontal overflow at `360`, `390`, `768`, and `1280` pixels.

