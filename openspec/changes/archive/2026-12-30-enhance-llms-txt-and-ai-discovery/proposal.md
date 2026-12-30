# Proposal: Enhance `llms.txt` and Add Dynamic `llms-full.txt` for AI Discovery

## Why
`frontend/public/llms.txt` is currently a static 29-line summary containing only top-level routes (including `/inquiry` which `robots.ts` disallows). It omits Toranj Plastic's published Plasco products, downloadable PDF catalog (`/api/products/catalog.pdf`), the 5 polymer families and 11 sub-grades, injection molding services, and all 51+ published knowledge-base articles. Upgrading `/llms.txt` and adding `/llms-full.txt` improves discoverability and accurate citation by AI agents and LLM search engines (ChatGPT Search, Perplexity, Claude, Gemini).

## What Changes
- Keep `frontend/public/llms.txt` updated as a clean, comprehensive curated index (linking to `/llms-full.txt`, the Plasco PDF catalog, the 5 polymer families, key public routes, and verified contact info—removing disallowed `/inquiry*` crawl links from the crawler index or clearly marking them as interactive inquiry forms).
- Add a dynamic Next.js route handler `frontend/src/app/llms-full.txt/route.ts` (`revalidate = 3600`) that pulls all currently published products, injection services, polymer families & sub-grades, and published Strapi articles/categories so AI agents get an always-current, factual Markdown index.

## Capabilities
- `article-seo-and-lead-cta`

## Non-Goals
- No prices, stock counts, guaranteed lead times, or internal/draft/private data may appear in `llms.txt` or `llms-full.txt`.
- No private routes (`/admin`, `/auth`, `/account`) are exposed.
