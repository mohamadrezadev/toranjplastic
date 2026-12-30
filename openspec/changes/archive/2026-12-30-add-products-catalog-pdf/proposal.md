# Proposal: Downloadable Plasco Products PDF Catalog

## Why
Wholesale buyers (بنکداران و پخش‌کننده‌ها) visiting `/products` often need an offline, shareable A4 Persian catalog of Toranj Plastic's published Plasco products to review in-store or forward to colleagues via WhatsApp/Telegram before submitting a wholesale inquiry.

## What Changes
- Add a public backend endpoint (`GET /api/v1/public/content/products/catalog.pdf`) that dynamically generates a branded A4 Persian RTL PDF catalog from all currently published products (optionally filtered by `category` slug), using `pdfkit` and `Vazirmatn` fonts.
- Add a same-origin Next.js proxy route (`GET /api/products/catalog.pdf`) so the browser never calls `BACKEND_API_URL` directly.
- Add a tracked download action on `/products` (`دانلود کاتالوگ PDF محصولات`) that downloads the catalog (and respects the active category filter when selected) and records the `catalog_pdf_download` Umami event.

## Capabilities
- `public-content-catalog`

## Non-Goals (Product Boundaries)
- **Not ecommerce:** The catalog PDF MUST NOT include prices, online checkout links, live inventory counts, or guaranteed delivery lead times. Every product entry and the catalog footer direct buyers to submit a wholesale inquiry (`/inquiry/product`) or call Toranj Plastic directly for daily pricing.
- **Published content only:** Draft, archived, or unpublished products and internal admin fields MUST NEVER appear in the generated PDF.
