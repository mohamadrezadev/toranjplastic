# Proposal: inquiry-sms-and-admin-notifications

## Why
Issue `#15` requires reliable, decoupled notifications after an inquiry is created:
1. The customer must receive a confirmation SMS containing their inquiry tracking code (`TRJ-XXXXXX`).
2. Configured administrators must receive an alert SMS for new inquiries.
3. The admin panel must show an in-panel notification for each new inquiry linking directly to its detail screen.
4. SMS delivery failures must never block or roll back inquiry creation, must be logged in the database, must prevent duplicate sends, and must support safe controlled retry.

The project's SMS panel is **Kavenegar**, and approved templates are configured in the panel (`otp`, `toranj-inquiry-customer`, `toranj-inquiry-admin`, plus optional `toranj-inquiry-message`).

## What Changes
- **Database schema & migration:**
  - Add `AdminNotification` model (linked to `Inquiry`, unique `dedupeKey`, `readAt`, `title`, `body`, `href`).
  - Add `NotificationDelivery` model (linked to `Inquiry`, enum `NotificationDeliveryStatus` (`PENDING`, `SENT`, `FAILED`, `SKIPPED`), unique `dedupeKey`, `channel`, `template`, `recipientMasked`, `recipientEncryptedOrValue` -> store normalized mobile masked in logs and non-sensitive `recipient` only inside DB delivery record for retry, `provider`, `providerMessageId`, `attemptCount`, `lastError`, `lastAttemptAt`, `sentAt`, `payload`).
- **Kavenegar SMS integration:**
  - Upgrade `HttpSmsProvider` / add `KavenegarSmsProvider` calling `https://api.kavenegar.com/v1/{apiKey}/verify/lookup.json` using env-configured `KAVENEGAR_API_KEY` (or `SMS_API_KEY`) and `KAVENEGAR_TEMPLATE_*` names with safe defaults.
  - Sanitize `%token`/`%token2`/`%token3` values (remove spaces as required by Kavenegar), pass spaced values (like customer display name) via `token10`.
  - Fall back to `MockSmsProvider` when `SMS_PROVIDER=mock` or API key is absent.
- **Decoupled notification orchestration (`NotificationService`):**
  - Look up real inquiry owner (`displayName`, `mobile`) when dispatching `notifyInquiryCreated` so `InquiryService` remains decoupled and non-blocking.
  - Persist `AdminNotification` once per inquiry (`dedupeKey = "admin-notification:inquiry:<id>"`).
  - Resolve admin SMS recipients by merging all `ACTIVE` users with role `ADMIN` or `SALES` from the database with `ADMIN_NOTIFICATION_MOBILE` (comma-separated) with deduplication and safe fallback to env mobiles if the DB query fails, and send both **customer confirmation SMS** (`INQUIRY_CREATED_CUSTOMER`) and **admin alert SMS** (`INQUIRY_CREATED_ADMIN`).
  - Persist `NotificationDelivery` rows with unique `dedupeKey` to prevent duplicate sends across retries/replays.
  - Never throw from `notifyInquiryCreated`; catch and record provider failures cleanly.
- **Admin Notifications API & UI:**
  - Backend endpoints under `/api/v1/admin/notifications` (protected by `ADMIN`/`SALES` / `INQUIRY_OPERATIONS` capability):
    - `GET /admin/notifications`: list recent `AdminNotification` items, unread count, and recent `NotificationDelivery` items (with `masked` phone numbers only — never raw secrets or unmasked phone logs).
    - `POST /admin/notifications/:id/read`: mark one notification read.
    - `POST /admin/notifications/read-all`: mark all unread notifications read.
    - `POST /admin/notifications/deliveries/:id/retry`: safely retry a `FAILED` delivery (enforces max attempt guard or explicit admin trigger, updates `attemptCount`, `lastAttemptAt`, `lastError`, `sentAt`, `status`).
  - Frontend `/admin/notifications` page (Persian, RTL, responsive, Astryx, `noindex`, `no-store`) and navigation link in `AdminNavigation.tsx`.
- **Environment documentation:**
  - Document `KAVENEGAR_*` and comma-separated `ADMIN_NOTIFICATION_MOBILE` in `.env.example`.

## Impact
- Additive Prisma migration (safe rollback by dropping new tables/enum).
- Existing inquiry submission contract remains unchanged and never fails on SMS errors.
- No secrets, API keys, or OTP values are committed or logged.
