# Proposal: Optimize SEO Landing Pages (`/injection-molding` & `/materials`)

## Why

In GitHub issue `#20` (and the remaining Umami conversion-tracking item from `#13`), two primary commercial landing pages still expose generic SEO metadata and incomplete conversion context:

- `/injection-molding` uses generic default `title` and `description` copy, omits Toranj's verified factory capability overview (Kahrizak, 80–450 ton machines, 5–1500 g shot weight, contract molding with customer molds, no mold-making), has no FAQ section or `FAQPage` JSON-LD, and lacks PII-free conversion tracking on its primary inquiry CTA.
- `/materials` already renders the 5 polymer families, inquiry steps, and FAQ section, but its default `title`/`H1` (`مواد اولیه`) misses high-intent commercial terms (`تأمین مواد اولیه پلیمری` and `گرانول تزریقی`), and its primary inquiry CTA lacks PII-free conversion tracking.

## What Changes

- Update `/injection-molding` metadata, default hero copy, verified factory capability overview, and add a structured FAQ section with `FAQPage` JSON-LD using the existing `ArticleFaq`, `faqPageJsonLd`, and `serializeJsonLd` helpers.
- Verify `/injection-molding/[slug]` metadata continues to fall back cleanly to service `name` and `summary` when CMS SEO fields are absent, without duplicating generic boilerplate.
- Upgrade `/materials` default `title`, `H1`, and lead description to clearly cover `تأمین مواد اولیه پلیمری و گرانول تزریقی`.
- Extend `frontend/src/lib/analytics.ts` with PII-free catalog CTA tracking events (`catalog_cta_inquiry_click`, `catalog_cta_phone_click`, `catalog_cta_whatsapp_click`) and add a lightweight client button wrapper used on the primary `/inquiry/*` CTAs of `/injection-molding` and `/materials`.
- Update `service-pages.test.tsx` and `material-pages.test.tsx` (plus unit test coverage for the analytics helper if needed) and verify `pnpm check` and `pnpm check:architecture`.

## Affected Capabilities

- `public-content-pages`
- `public-seo-rendering`

## Non-Goals

- No online store behavior (no cart, checkout, live inventory, or automatic pricing).
- No unverified prices, lead times, certificates, capacities, or mold-making claims. Only facts already approved in repository docs/code (`کهریزک`, `۸۰ تا ۴۵۰ تن`, `۵ تا ۱۵۰۰ گرم`, contract molding with customer molds, official proforma after review) may be shown.
- No Strapi CMS article authoring/publishing in this code change (wave-3 article `#17` and the two additional articles from `#20` are handled separately in Strapi v5).
- No backend or database schema changes.
