# Design: Downloadable Plasco Products PDF Catalog

## Architecture & Boundaries
1. **Backend (`backend/src/content/`):**
   - Add `CatalogPdfService` in `backend/src/content/catalog-pdf.service.ts` using `pdfkit` and `Vazirmatn-Regular.ttf` / `Vazirmatn-Bold.ttf` (matching the proven RTL BiDi shaping helper and Toranj dot-symbol vector rendering from `QuotationPdfService`).
   - Expose `GET /api/v1/public/content/products/catalog.pdf` on `ContentController` accepting optional `?category=<slug>`.
   - Query `PublicContentRepository.listProducts(...)` across pages (bounded loop, `pageSize: 100`, max 500 products) so only `PUBLISHED` products and safe public fields (`name`, `slug`, `category.name`, `summary`, `specifications`) enter the PDF.
   - Return `Content-Type: application/pdf`, `Content-Disposition: attachment; filename="toranj-plastic-catalog.pdf"`, `Cache-Control: public, max-age=300, stale-while-revalidate=600`, and `X-Content-Type-Options: nosniff`.
   - When `category` is provided and no published products match, return `404 NotFoundException` (`محصول منتشرشده‌ای در این دسته‌بندی یافت نشد.`) or a clean empty-state PDF when the overall catalog is empty. Returning a clean PDF when total is 0 or 404 for unknown category? Actually returning a clean 404 for an empty/invalid category filter prevents generating empty PDFs for arbitrary query strings, while returning a valid PDF (with an empty-state message) when `category` is omitted ensures `/products` download always yields a valid PDF. Let's support that cleanly.

2. **Frontend (`frontend/`):**
   - Add `frontend/src/app/api/products/catalog.pdf/route.ts` that forwards `GET` (and optional `category` query parameter) to `${BACKEND_API_URL}/public/content/products/catalog.pdf` and streams the PDF response with `Content-Type`, `Content-Disposition`, `Cache-Control`, and `X-Content-Type-Options: nosniff`.
   - Add a `TrackedCatalogButton` (or download link) on `frontend/src/app/(public)/(content)/products/page.tsx` with label `دانلود کاتالوگ PDF محصولات` pointing to `/api/products/catalog.pdf` (preserving `?category=...` when active), tracking `catalog_pdf_download` in Umami without blocking navigation.

## Security & Product Rules
- Zero prices, stock counts, or unverified delivery promises in the PDF; explicit inquiry-only footer (`استعلام قیمت و ثبت سفارش عمده: toranjplastic.ir/inquiry/product`).
- Only `PUBLISHED` products from `PublicContentRepository` are read; no admin/draft/internal fields are ever queried.
- `BACKEND_API_URL` is never exposed to the browser.

## Test Strategy
- Backend unit tests (`catalog-pdf.service.spec.ts`): verify PDF magic bytes (`%PDF-`), non-empty buffer for multi-product + specification payloads, and empty-catalog handling.
- Frontend route test (`frontend/src/app/api/products/catalog.pdf/route.test.ts`): verify proxy forwards `category` param safely, sets `nosniff`, and propagates upstream status on error.
- Frontend page test (`product-pages.test.tsx`): verify `/products` renders the `/api/products/catalog.pdf` download link (and includes `?category=...` when filtered).
- Full gate: `pnpm test`, `pnpm lint`, `pnpm check:architecture`, `pnpm build`.

## Rollout & Rollback
- Additive, zero schema/migration changes. Rollback is reverting the commit.
