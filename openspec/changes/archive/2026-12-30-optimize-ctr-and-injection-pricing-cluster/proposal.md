# Proposal: Optimize CTR Metadata & Strengthen Injection Pricing Internal Cluster

## Why
Google Search Console (`sc-domain:toranjplastic.ir`) shows high-intent rankings with CTR improvement potential (`/products` at pos `6.2` with `10.5%` CTR, `/materials/polyamide-pa66-gf30` at pos `7.6` with `6.2%` CTR, `پلاستیک مقاوم به حرارت` at pos `3.0` with `0` clicks) and growing impressions in the contract-injection pricing cluster (`تزریق پلاستیک اجرتی`, `ضرب تزریق پلاستیک`, `اجرت تزریق پلاستیک`).

## What Changes
- Enrich `/products` `metaDescription` to highlight the downloadable Plasco PDF catalog, wholesale factory-direct supply, and official proforma invoice.
- Enrich `/materials/[slug]` fallback `metaDescription` (when `item.metaDescription` is unset) with actionable B2B inquiry phrasing without fabricating pricing or stock.
- Enrich `/injection-molding` `metaDescription` and `INJECTION_PRICING_GUIDES` (`frontend/src/lib/injection-molding-landing.ts`) to link directly to the newly published Wave 6 weight/shots-per-kg and cycle-time/daily-output guides alongside existing per-shot cost guides.

## Capabilities
- `public-seo-rendering`

## Non-Goals
- No URL changes, no fabricated pricing/stock/lead-time claims, and no breaking changes to existing `H1` / `pageTitle` contracts.
