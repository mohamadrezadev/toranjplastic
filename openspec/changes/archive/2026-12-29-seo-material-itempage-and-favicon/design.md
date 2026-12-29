## Context

Toranj Plastic v1 is a non-ecommerce B2B industrial site (`AGENTS.md`): automated pricing, cart, live stock, and fabricated offers are prohibited. Google Search Console reported `Product snippets: 1 invalid item detected` on `/materials/polyamide-pa66` because `"@type": "Product"` requires `offers`, `review`, or `aggregateRating`.

## Decisions

- **Use `ItemPage` + `mainEntity: Thing` for `/materials/[slug]`:** Keeps rich structured metadata (`name`, `description`, `url`, `primaryImageOfPage`, `image`, `identifier` for grade, `alternateName` for manufacturer, `publisher`) while eliminating `Product` snippet validation errors.
- **Unify favicon delivery via `frontend/public/`:** Keeping `favicon.ico` in `frontend/public/` alongside `icon-192.png` and `favicon.svg` and removing `frontend/src/app/{favicon.ico,icon.png,apple-icon.png}` lets `frontend/src/app/layout.tsx` own the `<link rel="icon">` tags without Next.js injecting a conflicting `?favicon.*.ico` link.

## Risks / Trade-offs

- Google Search Console clears `Product snippets` warnings and updates the site favicon on subsequent recrawls after deployment.
