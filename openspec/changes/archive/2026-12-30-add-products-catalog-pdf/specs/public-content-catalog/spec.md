## ADDED Requirements

### Requirement: Downloadable published Plasco products PDF catalog
The backend SHALL dynamically generate a branded A4 Persian RTL PDF catalog (`GET /api/v1/public/content/products/catalog.pdf`) containing only published products (optionally filtered by a valid `category` slug), and the frontend SHALL expose it via a same-origin proxy route (`GET /api/products/catalog.pdf`) and a download button on `/products`.

#### Scenario: Visitor downloads the full Plasco products catalog PDF
- **WHEN** a visitor clicks the catalog download action on `/products` at 360, 390, 768, or 1280px
- **THEN** the link targets `/api/products/catalog.pdf` (never an internal backend hostname)
- **AND** the proxy streams a valid A4 Persian RTL PDF (`Content-Type: application/pdf`, `X-Content-Type-Options: nosniff`, safe `Content-Disposition` filename) containing the Toranj symbol, Jalali generation date, published product names, categories, summaries, approved specifications, and an explicit notice to submit an inquiry (`/inquiry/product`) for pricing
- **AND** the PDF contains zero prices, zero inventory counts, and zero unpublished/draft products

#### Scenario: Visitor downloads a category-filtered catalog PDF
- **WHEN** a visitor selects a category filter on `/products` (e.g. `?category=kitchenware`) and clicks the catalog download action
- **THEN** the link targets `/api/products/catalog.pdf?category=kitchenware` and the generated PDF includes only published products belonging to that category

#### Scenario: Empty or non-existent category catalog request
- **WHEN** a request is made for `/api/v1/public/content/products/catalog.pdf` with a category slug that has no published products (or when no published products exist)
- **THEN** the backend returns a valid, non-crashing response (either a clean empty-state PDF notice or HTTP 404 without leaking internal details or stack traces)
