# Design: Enhanced `llms.txt` & Dynamic `llms-full.txt`

## Architecture
1. **`frontend/public/llms.txt`:**
   - Static, fast, curated Markdown index following the `llms.txt` convention (`# Title`, `> Summary`, structured sections).
   - Lists verified capabilities (`80T to 450T`, `5g to 1500g`, Kahrizak Tehran), non-ecommerce boundary (official proforma invoice via inquiry), Plasco PDF catalog (`/api/products/catalog.pdf`), all 5 polymer families (`/materials/family/...`), link to `/llms-full.txt`, and verified contact numbers.
2. **`frontend/src/app/llms-full.txt/route.ts`:**
   - Next.js Route Handler (`export const revalidate = 3600;`) returning `text/markdown; charset=utf-8` with `Cache-Control: public, max-age=3600, stale-while-revalidate=7200`.
   - Fetches published items safely in parallel with `Promise.allSettled`:
     - `listProducts(1..N)` -> product name, summary, URL (`/products/<slug>`)
     - `listServices(1..N)` -> service name, summary, URL (`/injection-molding/<slug>`)
     - `MATERIAL_FAMILIES` + `listMaterials(1..N)` -> family & sub-grade URLs
     - `getAllStrapiArticlesForSitemap()` -> published article URLs (`/articles/<slug>`)
     - `getAllStrapiCategoriesForSitemap()` -> article category URLs (`/articles/category/<slug>`)
   - Degrades gracefully if any upstream API fails during build/runtime (returns available sections without crashing).

## Verification
- Unit test `frontend/src/app/llms-full.txt/route.test.ts` verifying `200`, `text/markdown; charset=utf-8`, dynamic entries from mocked APIs, and graceful fallback when APIs reject.
- `openspec validate`, `pnpm check:architecture`, `pnpm --filter frontend lint`, `pnpm --filter frontend typecheck`.
