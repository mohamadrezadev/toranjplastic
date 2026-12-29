## Context

`frontend/src/lib/analytics.ts` already implements safe `try/catch`-guarded Umami tracking for article and catalog CTAs (`article_cta_*`, `catalog_cta_*`). We extend the same helper module for `phone_cta_click` and `inquiry_form_submit`.

## Decisions

- **Strict non-PII payloads:** `phone_cta_click` sends only `{ placement: "footer" | "contact", channel: "sales" | "support" }` (never phone numbers). `inquiry_form_submit` sends only `{ kind: "product" | "injection" | "material" | "contact" }` (never user text, phone, or inquiry ID).
- **Client boundary:** Keep `Footer.tsx` and `contact/page.tsx` as Server Components by isolating the `onClick` handler inside a small `"use client"` `TrackedTelLink` wrapper around `@astryxdesign/core/Link`.

## Risks / Trade-offs

- `inquiry_form_submit` fires at submit time rather than after server redirect, which avoids adding client tracking scripts to private `/account/inquiries/*` pages while still measuring valid submission attempts.
