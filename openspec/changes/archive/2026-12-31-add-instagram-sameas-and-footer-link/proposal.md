# Proposal: Add Official Instagram `sameAs` in `Organization` JSON-LD & Footer Link

## Why
Google and AI search engines (ChatGPT Search, Perplexity, Gemini) use `Organization.sameAs` and visible official social links to verify brand entity identity across the web. Adding Toranj Plastic's official Instagram profile (`https://www.instagram.com/toranjplasticir`) connects the site's Umami Instagram referral channel with structured Schema.org entity signals.

## What Changes
- Add `sameAs: ["https://www.instagram.com/toranjplasticir"]` to `organizationJsonLd()` in `frontend/src/lib/jsonld.ts`.
- Add the official Instagram link (`@toranjplasticir`) to the contact column in `frontend/src/components/navigation/Footer.tsx`.

## Capabilities
- `public-seo-rendering`
