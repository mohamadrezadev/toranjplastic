# Proposal: Materials Family Filter, Article-to-Material Linking, and Secure Inquiry Attachments

## Why

To complete the next phase of Issue `#11` (`[Competitor Analysis] بررسی بسپارمارکت و توسعه کاتالوگ مواد اولیه و خدمات تزریق`), three high-value B2B capabilities are needed:
1. Industrial buyers browsing `/materials` need live family filtering (`PA`, `POM`, `PC`, `ABS`, `PP`) with accurate live counters derived from published materials.
2. Readers of knowledge-base articles (`/articles/[slug]`) need structured internal links to the new 5 polymer family pillar pages and 11 inquiry subgrades.
3. Customers requesting contract injection molding (`/inquiry/injection`) need to attach part photos or technical drawings (JPEG/PNG/WebP/PDF) securely, with strict server-side ownership and private streaming for both customer and staff views.

## What Changes

- Update `public-content-catalog`: add `?family=<slug>` filtering and live family counts to `/materials` derived strictly from published materials (with `noindex` on filtered query views).
- Update `article-seo-and-lead-cta`: render relevant polymer family and subgrade links on `/articles/[slug]` so knowledge-base articles connect directly to `/materials/family/...` and `/materials/...`.
- Update `customer-inquiries`: add `InquiryAttachment` Prisma model + migration, server-side magic-byte validated multipart upload (`POST /api/v1/inquiries/:id/attachments`), owner-scoped customer download and staff-scoped admin download (`Cache-Control: private, no-store`), optional file input in `/inquiry/injection`, and attachment lists in `/account/inquiries/[id]` and `/admin/inquiries/[id]`.

## Non-Goals

- No online store, cart, live inventory, or automated pricing.
- No unverified technical datasheet values or base-price tables.
- No public caching or public URLs for customer inquiry attachments.

## Affected Capabilities

- `public-content-catalog`
- `article-seo-and-lead-cta`
- `customer-inquiries`
