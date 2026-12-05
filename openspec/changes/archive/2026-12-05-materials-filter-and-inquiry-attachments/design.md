# Design: Materials Family Filter, Article-to-Material Links, and Inquiry Attachments

## 1. Materials Family Filter & Live Counters (`frontend/`)

- `frontend/src/app/(public)/(content)/materials/page.tsx` reads optional `family` search param alongside `q` and `page`.
- Published materials are fetched from the existing backend `/api/v1/public/materials` API (across pages so counts are exact and never invented).
- Live counts per family (`MATERIAL_FAMILIES`) are computed by matching each material's `family` label via `findMaterialFamilyByLabel`.
- Filter pills link to `/materials` (all) and `/materials?family=<slug>` with `aria-current="page"` on the active filter. Filtered views emit `noindex, follow` while `/materials/family/<slug>` remains the canonical indexed pillar page.

## 2. Article-to-Material Internal Linking (`frontend/`)

- `frontend/src/lib/article-material-links.ts` provides a deterministic mapping from article slugs/categories/keywords to verified polymer family URLs (`/materials/family/...`) and subgrade URLs (`/materials/...`).
- `frontend/src/app/(public)/(content)/articles/[slug]/page.tsx` renders a `مواد اولیه مرتبط با این مقاله` section using Astryx `Card`, `Heading`, and `Link` components.

## 3. Secure Inquiry Attachments (`backend/` + `frontend/`)

### Data Model & Rollback
- New additive Prisma table `InquiryAttachment` (`id`, `inquiryId`, `uploadedById`, `originalName`, `mimeType`, `sizeBytes`, `storageKey`, `checksumSha256`, `createdAt`) with cascade delete on `Inquiry`.
- Rollback: `DROP TABLE IF EXISTS "InquiryAttachment";` with zero impact on existing inquiry records.

### Storage & Security Controls
- Reuses `MediaModule`'s `MEDIA_STORAGE` (`mounted-disk` or `s3`) and `MEDIA_CONFIG.maxUploadBytes` (capped at 10 MB).
- Magic-byte inspection allows only `image/jpeg`, `image/png`, `image/webp`, and `application/pdf`. Spoofed or oversized files are rejected with `400` and temporary objects are deleted immediately.
- Max 5 attachments per inquiry.
- Ownership and authorization:
  - `POST /api/v1/inquiries/:id/attachments` and `GET /api/v1/inquiries/:id/attachments/:attachmentId` require `AuthGuard` (+ `CsrfGuard` on POST) and enforce `inquiry.ownerId === account.id` on the server; non-owned or missing records return `404`.
  - `GET /api/v1/admin/inquiries/:id/attachments/:attachmentId` requires `AuthGuard` + `Capabilities('INQUIRY_MANAGE')` (or staff inquiry access).
- Private streaming responses set `Cache-Control: private, no-store`, `X-Content-Type-Options: nosniff`, and `Content-Disposition: attachment`. `storageKey` is never returned in API DTOs.

### Frontend Integration
- `InquiryForm.tsx` (`kind === "injection"`) includes an optional `<input type="file" name="attachment" accept=".jpg,.jpeg,.png,.webp,.pdf" />`.
- `createInquiryAction` creates the inquiry first, then uploads the optional attachment via `uploadInquiryAttachment` before redirecting to `/account/inquiries/${created.id}?created=1`.
- Next.js route handlers `/api/account/inquiries/[id]/attachments/[attachmentId]` and `/api/admin/inquiries/[id]/attachments/[attachmentId]` proxy authenticated downloads with `Cache-Control: private, no-store`.
- Customer detail (`/account/inquiries/[id]`) and admin detail (`/admin/inquiries/[id]`) render the attachment list with safe download links.
