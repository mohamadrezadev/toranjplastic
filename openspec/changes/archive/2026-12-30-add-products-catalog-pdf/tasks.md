## 1. Backend Catalog PDF Generation
- [x] 1.1 Create `backend/src/content/catalog-pdf.service.ts` to render a branded A4 Persian RTL PDF of published Plasco products (name, category, summary, specifications, and inquiry-only pricing notice; no prices or inventory).
- [x] 1.2 Wire `GET /api/v1/public/content/products/catalog.pdf` in `backend/src/content/content.controller.ts`, `content.service.ts`, and `content.module.ts` with optional `category` query filter and safe headers.
- [x] 1.3 Add unit tests in `backend/src/content/catalog-pdf.service.spec.ts` and `content.service.spec.ts` verifying valid `%PDF-` output, category filtering, and empty-state behavior.

## 2. Frontend Proxy & `/products` Download UI
- [x] 2.1 Add same-origin proxy route `frontend/src/app/api/products/catalog.pdf/route.ts` and unit test `route.test.ts`.
- [x] 2.2 Add `دانلود کاتالوگ PDF محصولات` button on `frontend/src/app/(public)/(content)/products/page.tsx` with Umami `catalog_pdf_download` tracking and category filter preservation, and update `product-pages.test.tsx`.

## 3. Verification
- [x] 3.1 Run `openspec validate add-products-catalog-pdf`.
- [x] 3.2 Run backend and frontend tests, lint, `pnpm check:architecture`, and production builds.
