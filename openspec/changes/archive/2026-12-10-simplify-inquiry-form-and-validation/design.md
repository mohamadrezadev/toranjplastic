# Design: Simplified Categorized Inquiry Form & Server Validation

## Data Model & Additive Migration
- Add nullable columns and relations to `Inquiry` in `backend/prisma/schema.prisma`:
  - `trackingCode String? @unique`
  - `idempotencyKey String?`
  - `categoryId String?` (`Category? @relation(fields: [categoryId], references: [id], onDelete: SetNull)`)
  - `@@unique([ownerId, idempotencyKey])`, `@@index([categoryId])`
- Additive migration `backend/prisma/migrations/20261210150000_inquiry_tracking_idempotency_category/migration.sql`.
- Rollback SQL:
  ```sql
  ALTER TABLE "Inquiry" DROP CONSTRAINT IF EXISTS "Inquiry_categoryId_fkey";
  DROP INDEX IF EXISTS "Inquiry_categoryId_idx";
  DROP INDEX IF EXISTS "Inquiry_ownerId_idempotencyKey_key";
  DROP INDEX IF EXISTS "Inquiry_trackingCode_key";
  ALTER TABLE "Inquiry" DROP COLUMN IF EXISTS "categoryId", DROP COLUMN IF EXISTS "idempotencyKey", DROP COLUMN IF EXISTS "trackingCode";
  ```
- Existing rows remain untouched (`trackingCode` and `categoryId` nullable; UI falls back to `id.slice(-10)` when `trackingCode` is null on historical records).

## Backend Security & Anti-Spam Boundaries
- **Tracking code generation:** `TRJ-` + 6 characters from `23456789ABCDEFGHJKLMNPQRSTUVWXYZ` inside `PrismaInquiryRepository.create`, with up to 3 collision retries on `P2002` for `trackingCode`.
- **Idempotency:** Checked before rate-limit counting via `findByIdempotencyKey(ownerId, key)`; also handles concurrent `P2002` race on `(ownerId, idempotencyKey)` by returning the committed inquiry.
- **Rate limiting:** Sliding-window counters in `InquiryService`:
  - Per owner: `INQUIRY_RATE_LIMIT_PER_USER` (default `8`) per `INQUIRY_RATE_WINDOW_SECONDS` (default `600`s).
  - Per IP ceiling: `INQUIRY_RATE_LIMIT_PER_IP` (default `30` per window) so shared NAT office networks are not unduly blocked.
- **Near-duplicate guard:** Within 5 minutes for the same `ownerId` + `type` + matching target/core content, return 409 `INQUIRY_DUPLICATE_RECENT` with `existingInquiryId` and `trackingCode`.
- **Honeypot & validation:** Non-empty `website` field triggers `INQUIRY_SPAM_BLOCKED` audit + 400; meaningful minimum lengths (`partDescription >= 5`, `polymerName >= 2`, `description >= 10` on contact); `categoryId` checked against `product.categoryId`.
- **Notification independence:** `notifyCreated` catches errors and never fails inquiry creation.

## Frontend Flow & UX
- `inquiry/layout.tsx` checks `getAccountAccess()`: renders `CustomerPortalShell` when authenticated, or delegates `{children}` without prematurely overwriting `next` so `inquiry/page.tsx` and `inquiry/[type]/page.tsx` redirect to `/auth/login?next=<exact path + query>`.
- `LoginPage`, `RegisterPage`, and `registerAction` preserve valid local `next` paths (`/inquiry...`, `/account...`).
- Public `/products?category=...` and `/materials/family/[slug]` pass `category` / `family` to `/inquiry/product` and `/inquiry/material`.
- `InquiryForm.tsx` presents a concise single-page form per inquiry category with primary fields up front, `<details>` for «اطلاعات تکمیلی (اختیاری)», `moldStatus` presets with «اطلاع ندارم», pre-selected context banner, `idempotencyKey`, honeypot input, and value retention on failure.
- `/account/inquiries/[id]` shows `trackingCode` on creation success banner & detail header; `/admin/inquiries` adds `categoryId` filter and `trackingCode` display/search.
