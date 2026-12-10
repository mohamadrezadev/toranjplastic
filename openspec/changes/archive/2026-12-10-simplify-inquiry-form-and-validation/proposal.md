# Proposal: Simplify Inquiry Form, Preserve Context, and Harden Server Validation

## Why
The current inquiry form forces every customer through a 3–4 step wizard with up to 13 fields (including specialized polymer/mold inputs), loses the selected product or material when an unauthenticated user is redirected through login/registration, and lacks server-side anti-spam controls (idempotency, near-duplicate protection, rate limiting, honeypot, and suspicious-event logging) as well as structured category filtering and readable tracking codes.

## What Changes
- Replace the multi-step wizard on `/inquiry/[type]` with concise, categorized single-page smart forms (`product`, `injection`, `material`, `contact`) that show only essential fields up front and group optional technical/delivery details inside a collapsible «اطلاعات تکمیلی (اختیاری)» section with plain-language guidance and explicit «اطلاع ندارم» options.
- Preserve exact `/inquiry/[type]?slug=...&category=...&family=...` destinations through login and registration redirects so product, category, service, or polymer family selections are never lost.
- Add `trackingCode`, `idempotencyKey`, and `categoryId` to `Inquiry` via an additive migration, and enforce server-side validation, idempotency replay, short-window near-duplicate detection, owner+IP rate limiting, honeypot filtering, and metadata-only suspicious-event audit logging while keeping notification delivery strictly non-blocking.
- Expose structured `categoryId`/`trackingCode` filtering and display in `/admin/inquiries` and show the readable tracking code on customer inquiry confirmation/detail pages.

## Affected Capabilities
- `guided-inquiry-form` (modified: single-page categorized forms with collapsible optional section and preserved auth redirect context)
- `customer-inquiries` (added: tracking code, structured `categoryId`, idempotency, short-window duplicate protection, owner+IP rate limiting, honeypot, meaningful text checks, and suspicious audit logging)
- `admin-inquiry-operations` (added: structured category/item filters and tracking-code search/display)

## Non-Goals
- No ecommerce features (no cart, online checkout, live stock, or automated pricing).
- No unauthenticated guest inquiries; customers continue signing in before submitting so requests stay trackable in `/account/inquiries`.
- No mandatory always-on CAPTCHA on normal customers.
