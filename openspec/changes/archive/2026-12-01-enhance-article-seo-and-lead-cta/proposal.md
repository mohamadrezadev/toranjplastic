# Proposal: Enhance Article SEO, AI Visibility, and Lead CTA

## Why
Currently, article pages in `frontend/` emit `openGraph.type: "website"`, omit `dateModified` and `mainEntityOfPage` from `Article` JSON-LD, lack `BreadcrumbList` JSON-LD on article and category pages, do not render `Organization` JSON-LD globally in the root layout, lack `llms.txt` and explicit AI crawler rules in `robots.ts`, keep pagination canonicals pointing to page 1, and have no inquiry/contact CTA or privacy-conscious Umami conversion tracking on article pages.

## What Changes
- **Capability `article-seo-and-lead-cta`**:
  - Render `Organization` JSON-LD globally in `frontend/src/app/layout.tsx` using verified company details (`email: info@toranjplastic.com`, existing phone numbers and address, without guessing `sameAs`).
  - Map `updatedAt` in `frontend/src/lib/strapi.ts` and enrich `Article` JSON-LD with `dateModified`, `mainEntityOfPage`, and `author` («تیم فنی ترنج پلاستیک»).
  - Add `BreadcrumbList` JSON-LD on article detail and article category pages.
  - Set `openGraph.type: "article"` (with `publishedTime`, `modifiedTime`, `section`) in `frontend/src/lib/content-metadata.ts` for article detail pages.
  - Implement self-canonical URLs for article and category pagination (`?page=N`) and return `notFound()` / `noindex` for invalid or out-of-range page numbers.
  - Add `frontend/public/llms.txt` and explicitly allow `GPTBot`, `OAI-SearchBot`, `PerplexityBot`, `Google-Extended`, and `ClaudeBot` in `frontend/src/app/robots.ts` while preserving private route disallows.
  - Add privacy-conscious Umami script integration (optional via `NEXT_PUBLIC_UMAMI_WEBSITE_ID` and `NEXT_PUBLIC_UMAMI_SCRIPT_URL`) and an `ArticleLeadCta` component (inquiry link + phone/WhatsApp) that works cleanly even when analytics is disabled.

## Non-Goals
- Does not change Strapi CMS schemas (`Author`, `FAQ`, `References`) or replace `PreservedText` with Strapi Blocks + TOC (covered in Phase 3).
- Does not add `LocalBusiness` with unverified fields (such as street/postalCode/geo) or guess `sameAs` social URLs.
- Does not introduce ecommerce, pricing, or PII tracking.
