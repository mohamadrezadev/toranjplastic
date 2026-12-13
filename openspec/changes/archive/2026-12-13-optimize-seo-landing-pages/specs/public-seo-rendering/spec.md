## ADDED Requirements

### Requirement: Commercial landing pages expose targeted Persian SEO metadata and FAQ structured data
The `/injection-molding` and `/materials` collection routes SHALL expose targeted Persian default titles, H1 headings, and meta descriptions for contract injection molding (`تزریق پلاستیک اجرتی و کارمزدی`, `قالب مشتری`, `کهریزک`, `۸۰ تا ۴۵۰ تن`) and polymer raw material supply (`تأمین مواد اولیه پلیمری و گرانول تزریقی`), and `/injection-molding` SHALL render valid `FAQPage` JSON-LD matching its visible FAQ items.

#### Scenario: Injection molding metadata and FAQPage JSON-LD
- **WHEN** metadata and HTML are generated for `/injection-molding` without a CMS banner override
- **THEN** the metadata title includes `تزریق پلاستیک اجرتی` or `کارمزدی`, the description references verified capabilities (`کهریزک` and `۸۰ تا ۴۵۰ تن`), and the page includes a `script[type="application/ld+json"]` block with `"@type": "FAQPage"` matching the visible FAQ questions

#### Scenario: Materials metadata targets polymer supply and granules
- **WHEN** metadata and HTML are generated for `/materials` without a CMS banner override
- **THEN** the metadata title and default `H1` read `تأمین مواد اولیه پلیمری و گرانول تزریقی` and the lead description mentions inquiry-based supply without implying guaranteed stock or price
