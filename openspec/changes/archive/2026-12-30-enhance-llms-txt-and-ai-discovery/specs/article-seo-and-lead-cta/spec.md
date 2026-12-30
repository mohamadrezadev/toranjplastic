## MODIFIED Requirements

### Requirement: AI crawler visibility and llms.txt
`frontend/public/llms.txt` SHALL provide a verified, structured Markdown overview of Toranj Plastic (including key public hubs, the downloadable Plasco PDF catalog `/api/products/catalog.pdf`, the 5 polymer families, verified contact details, and a link to `/llms-full.txt`), `frontend/src/app/llms-full.txt/route.ts` SHALL dynamically serve a complete Markdown index of published products, injection services, polymer materials, and published articles (`text/markdown; charset=utf-8`), and `robots.ts` SHALL explicitly allow `GPTBot`, `OAI-SearchBot`, `PerplexityBot`, `Google-Extended`, and `ClaudeBot` while keeping private routes disallowed.

#### Scenario: Robots configuration allows AI bots and protects private routes
- **WHEN** `robots()` is evaluated
- **THEN** rules include `GPTBot`, `OAI-SearchBot`, `PerplexityBot`, `Google-Extended`, and `ClaudeBot` with `allow: "/"` and `disallow: ["/admin", "/auth/", "/account", "/inquiry"]`

#### Scenario: AI agent fetches /llms.txt and /llms-full.txt
- **WHEN** an AI crawler or user requests `/llms.txt` or `/llms-full.txt`
- **THEN** `/llms.txt` returns verified company facts, core public links (including `/api/products/catalog.pdf` and `/llms-full.txt`), and zero fabricated pricing or inventory claims
- **AND** `/llms-full.txt` returns HTTP `200` (`text/markdown; charset=utf-8`) listing published products, injection services, polymer families/materials, and published Strapi articles cleanly, degrading gracefully to verified static hubs if upstream APIs are unavailable
