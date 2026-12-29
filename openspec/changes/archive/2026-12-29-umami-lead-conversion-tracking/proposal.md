# Change: Privacy-Safe Umami Phone & Inquiry Conversion Tracking

## Why

Umami currently tracks pageviews and catalog CTA clicks (`catalog_cta_inquiry_click`), plus article CTA clicks (`article_cta_*`), but does not track clicks on direct phone links (`tel:`) in the site footer or `/contact` page, nor inquiry form submissions on `/inquiry`. Adding PII-free conversion events lets the team measure which pages and articles generate real phone calls and inquiry submissions.

## What Changes

- Extend `frontend/src/lib/analytics.ts` with `trackPhoneClickEvent` (`phone_cta_click`, passing only static `placement` and `channel`) and `trackInquirySubmitEvent` (`inquiry_form_submit`, passing only static `kind`).
- Add a lightweight `"use client"` `TrackedTelLink` component (in `frontend/src/components/navigation/` or `frontend/src/components/content/`) and wire it to `tel:` links in `Footer.tsx` (`placement: "footer"`) and `contact/page.tsx` (`placement: "contact"`).
- Call `trackInquirySubmitEvent({ kind })` inside `InquiryForm.tsx` when a valid form submission proceeds.
- Add unit tests verifying PII-free Umami calls and safe no-op behavior when `window.umami` is absent.

## Impact

- Affected specs: `public-seo-rendering`
- Affected code: `frontend/src/lib/analytics.ts`, `frontend/src/components/navigation/Footer.tsx`, `frontend/src/components/navigation/TrackedTelLink.tsx`, `frontend/src/app/(public)/(content)/contact/page.tsx`, `frontend/src/app/inquiry/InquiryForm.tsx`, and frontend unit tests.
