## ADDED Requirements

### Requirement: Materials hub metadata communicates B2B inquiry value cleanly
The `/materials` hub route MUST emit a Persian `title` and `description` that highlight polymer families (`PP`, `ABS`, `PA6/PA66-GF30`, `POM`, `PC`), bulk and 25kg bag inquiry, and official proforma invoice (`پیش‌فاکتور رسمی`) without guaranteeing live stock, automated pricing, or lead times.

#### Scenario: Materials hub metadata is generated for search engines
- **WHEN** `generateMetadata` runs for `/materials` without search/filter `noindex` params
- **THEN** the returned title targets polymer raw material & injection granule supply (`تأمین مواد اولیه پلیمری و گرانول تزریقی`)
- **AND** the meta description highlights polymer families, 25kg bag / bulk inquiry, and `پیش‌فاکتور رسمی`
