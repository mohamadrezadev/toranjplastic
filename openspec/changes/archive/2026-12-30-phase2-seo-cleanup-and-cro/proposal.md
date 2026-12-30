# Proposal: Phase 2 Technical SEO Cleanup & Lead Conversion Optimization

## Why
1. Google Search Console (`sc-domain:toranjplastic.ir`) reports `2` active malformed-URL 404s on both `www` and apex (`/$` and `/&`), while `www` already 301-redirects to `toranjplastic.ir`.
2. Umami Cloud shows `131` visitors and `7` catalog PDF downloads in 30 days, but `0` `phone_cta_click` and `0` `inquiry_form_submit` events. Generic `/inquiry` links on all articles and the lack of Phone/WhatsApp buttons inside `DetailInquiryCard` create unnecessary friction for B2B buyers.

## What Changes
- **Track A (`seo-crawl-hygiene`):** Add permanent `301` redirects for malformed `/$` and `/&` paths to `/` in `frontend/next.config.ts`.
- **Track B (`article-seo-and-lead-cta`):**
  - Make `ArticleLeadCta` category-aware (`polymer-materials` -> `/inquiry/material`, `tech-production`/`mold-design` -> `/inquiry/injection`, fallback `/inquiry`) and pass `item.category?.slug` from the article detail page.
  - Add direct Sales Phone (`tel:09132075925`) and WhatsApp (`https://wa.me/989132075925`) quick-action buttons inside `DetailInquiryCard` on product, material, and injection detail pages.

## Capabilities
- `seo-crawl-hygiene`
- `article-seo-and-lead-cta`

## Non-Goals
- No pricing, live inventory, or guaranteed lead-time claims.
