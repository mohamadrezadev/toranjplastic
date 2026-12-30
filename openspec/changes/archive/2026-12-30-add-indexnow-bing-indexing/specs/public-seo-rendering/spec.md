## ADDED Requirements

### Requirement: IndexNow verification key and automatic public URL notification
The frontend SHALL serve a valid IndexNow verification key file at `/8f3c9d4e7a1b20654c8e9f1a2b3d4e5f.txt` and SHALL submit non-blocking IndexNow notifications to `https://api.indexnow.org/indexnow` for updated public article and category URLs when Strapi triggers `/api/revalidate`.

#### Scenario: IndexNow pings updated public URLs on Strapi revalidation
- **WHEN** `/api/revalidate` receives an authorized Strapi webhook for a published or updated article/category
- **THEN** `submitIndexNow` sends the affected public `https://toranjplastic.ir/...` URLs (excluding `/sitemap.xml` and private routes) along with `key` and `keyLocation` to `https://api.indexnow.org/indexnow`
- **AND** any upstream IndexNow network error or timeout does not cause `/api/revalidate` to fail
