# Design: SEO Crawl Hygiene (Issue #18)

## 1. Canonical Host `301` Redirect (`frontend/next.config.ts`)

Add a pure helper `buildCanonicalHostRedirects(env)`:

- Parse `env.NEXT_PUBLIC_SITE_URL` using `new URL(...)`.
- Ignore missing/invalid values, non-`http(s)` protocols, `localhost`, `127.0.0.1`, `[::1]`, raw IPv4 addresses, and hostnames that already start with `www.`.
- For a valid non-local apex origin (e.g., `https://toranjplastic.ir`), return:
  ```ts
  [
    {
      source: "/:path*",
      has: [{ type: "host", value: `www.${parsed.hostname}` }],
      destination: `${parsed.origin}/:path*`,
      statusCode: 301,
    },
  ]
  ```
- Combine with `LEGACY_PRODUCT_TO_INJECTION_REDIRECTS` inside `nextConfig.redirects()`.
- Next.js automatically preserves query strings on redirect destinations.

## 2. `rel="nofollow"` Propagation

- `Button` (`frontend/src/components/ui/Button.tsx`) already accepts and forwards `rel?: string` to `@astryxdesign/core/Button`.
- `ActionLink` (`frontend/src/components/navigation/ActionLink.tsx`) adds optional `rel?: string` and forwards it to `Button`.
- Helper rule: any public link whose `href` starts with `/inquiry`, `/account`, or `/search` carries `rel="nofollow"`:
  - `Header.tsx`: `/search` Button, `/inquiry` ActionLink, `/account` ActionLink.
  - `MobileNavigation.tsx`: `/search`, `/inquiry`, `/account` ActionLinks.
  - `Footer.tsx`: `FooterLinks` applies `rel="nofollow"` for `/inquiry` and `/account`.
  - `ContentPage.tsx`: `DetailInquiryCard` applies `rel="nofollow"` when `actionHref` targets `/inquiry` or `/account`.
  - `ArticleLeadCta.tsx`: `/inquiry` Button carries `rel="nofollow"`.
  - Public pages: `page.tsx`, `about/page.tsx`, `contact/page.tsx`, `products/page.tsx`, `materials/page.tsx`, `materials/family/[slug]/page.tsx`, `injection-molding/page.tsx`.
- `frontend/src/app/robots.ts` remains unchanged (`DISALLOWED_PATHS = ["/admin", "/auth/", "/account", "/inquiry"]`).

## 3. Catalog Filter & Pagination Metadata Alignment

- `frontend/src/lib/content-metadata.ts`:
  - Change `alternates: { canonical: path }` to `...(noindex ? {} : { alternates: { canonical: path } })`.
  - Rationale: Google explicitly warns against combining `noindex` with a `canonical` pointing to a different URL because the directives contradict each other.
- `frontend/src/app/(public)/(content)/products/page.tsx`:
  - Read `page`, `q`, `category` in `generateMetadata`.
  - `const noindex = Boolean(q || category);`
  - `const canonicalPath = !noindex && page > 1 ? \`/products?page=${page}\` : "/products";`
- `frontend/src/app/(public)/(content)/materials/page.tsx`:
  - Read `page`, `q`, `family` in `generateMetadata`.
  - `const noindex = Boolean(q || activeFamily);`
  - `const canonicalPath = !noindex && page > 1 ? \`/materials?page=${page}\` : "/materials";`
- `frontend/src/app/(public)/(content)/injection-molding/page.tsx`:
  - Read `page`, `q` in `generateMetadata`.
  - `const noindex = Boolean(q);`
  - `const canonicalPath = !noindex && page > 1 ? \`/injection-molding?page=${page}\` : "/injection-molding";`

## 4. Compatibility & Security

- Zero changes to backend, database, authentication, or private route protection.
- No secrets or PII added.
- Runflare deployment runbook documents `NEXT_PUBLIC_SITE_URL=https://toranjplastic.ir` as required for the `www.` redirect rule at build time.
