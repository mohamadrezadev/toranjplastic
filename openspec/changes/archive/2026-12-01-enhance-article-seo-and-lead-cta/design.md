# Design: Enhance Article SEO, AI Visibility, and Lead CTA

## Architecture & Boundaries
- **JSON-LD Helpers (`frontend/src/lib/jsonld.ts`)**:
  - Update `organizationJsonLd()` to include `email: "info@toranjplastic.com"`. Keep `@type: "Organization"` (defer `LocalBusiness` until all required fields are verified).
  - Add `breadcrumbJsonLd(items)` and `articleJsonLd(article)` using `siteName`, `absoluteUrl`, `article.updatedAt || article.publishedAt`, and `author: { "@type": "Organization", name: "تیم فنی ترنج پلاستیک", url: absoluteUrl("/") }`.
  - Render `organizationJsonLd()` once in `frontend/src/app/layout.tsx` via `<script type="application/ld+json">`.
- **Metadata & Pagination (`frontend/src/lib/content-metadata.ts`, `articles/page.tsx`, `articles/category/[slug]/page.tsx`)**:
  - Add `openGraphType?: "website" | "article"`, `publishedTime`, `modifiedTime`, `section` to `PublicMetadataInput`.
  - Add strict page parameter parser `parseStrictPageNumber(raw)` returning `{ page: number; valid: boolean }` so invalid values (`0`, `-1`, `abc`) are detected and handled with `noindex` + `notFound()`.
  - For valid `page > 1`, `canonical` is `${basePath}?page=${page}`. For `page > totalPages` (or `page > 1` when `totalPages === 0`), call `notFound()`.
- **Analytics & Lead CTA (`frontend/src/lib/analytics.ts`, `frontend/src/components/content/ArticleLeadCta.tsx`)**:
  - Load Umami `<Script>` in `layout.tsx` only when both `NEXT_PUBLIC_UMAMI_SCRIPT_URL` and `NEXT_PUBLIC_UMAMI_WEBSITE_ID` are set.
  - `trackUmamiEvent(eventName, data)` safely checks `typeof window !== "undefined" && typeof window.umami?.track === "function"` and only passes non-PII fields (`placement`, `slug`).
  - `ArticleLeadCta` uses Astryx `Card`, `VStack`, `HStack`, `Heading`, `Text`, and project `Button` / `DirectionalData` in RTL, linking to `/inquiry`, `tel:09132075925`, and `https://wa.me/989132075925`.
- **ADR / Documentation**:
  - Document the SEO/Umami/Canonical architectural decisions in `docs/decisions/` (e.g., `docs/decisions/0003-article-seo-and-umami-analytics.md`) and update `.env.example`.
- **Test Strategy**:
  - Unit tests in `frontend/src/lib/jsonld.test.ts`, `frontend/src/app/robots.test.ts` (or in existing test suites), and `frontend/src/app/(public)/(content)/articles/article-pages.test.tsx`.
