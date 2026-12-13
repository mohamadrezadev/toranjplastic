# Design: inquiry-sms-and-admin-notifications

## Architecture Decisions
1. **Provider abstraction (`SMS_PROVIDER`):**
   - `KavenegarSmsProvider` implements `SmsProvider` using `fetch` against `https://api.kavenegar.com/v1/${encodeURIComponent(apiKey)}/verify/lookup.json` with `URLSearchParams` POST body (`receptor`, `template`, `token`, `token2`, `token3`, `token10`).
   - API key is passed in Kavenegar's documented URL path segment and is **never** logged in errors or messages.
   - Timeout (`AbortSignal.timeout(8000)`) prevents hung requests from exhausting workers.
   - Template mapping comes from env (`KAVENEGAR_TEMPLATE_LOGIN_OTP`, `KAVENEGAR_TEMPLATE_RESET_OTP`, `KAVENEGAR_TEMPLATE_INQUIRY_CUSTOMER`, `KAVENEGAR_TEMPLATE_INQUIRY_ADMIN`, `KAVENEGAR_TEMPLATE_INQUIRY_MESSAGE`, `KAVENEGAR_TEMPLATE_QUOTATION_CUSTOMER`), defaulting to the templates created in Kavenegar:
     - `PASSWORD_RESET_OTP` -> `otp`
     - `INQUIRY_CREATED_CUSTOMER` -> `toranj-inquiry-customer`
     - `INQUIRY_CREATED_ADMIN` -> `toranj-inquiry-admin`
     - `INQUIRY_MESSAGE_CUSTOMER` -> `toranj-inquiry-message`
     - `QUOTATION_ISSUED_CUSTOMER` -> `toranj-quotation-customer`
   - Space stripping: Kavenegar rejects spaces inside `%token`, `%token2`, `%token3`; values sent in those slots replace whitespace with `-` or strip spaces, while customer display names are passed in `%token10` (truncated to 4 words max / safe length).

2. **Database persistence & idempotency:**
   - `AdminNotification`:
     - `id`, `inquiryId` (optional FK to `Inquiry`, `onDelete: Cascade`), `kind` (default `'INQUIRY_CREATED'`), `title`, `body`, `href`, `dedupeKey` (`@unique`), `readAt`, `createdAt`.
   - `NotificationDelivery`:
     - `id`, `inquiryId` (optional FK to `Inquiry`, `onDelete: Cascade`), `channel` (`'SMS'`), `template` (string), `recipient` (normalized mobile `09XXXXXXXXX`, never exposed in admin API response — API returns `recipientMasked`!), `recipientMasked`, `provider` (`'kavenegar' | 'mock' | 'http'`), `providerMessageId`, `status` (`PENDING | SENT | FAILED | SKIPPED`), `attemptCount`, `lastError` (sanitized, max 300 chars, no API key), `dedupeKey` (`@unique`), `payload` (Json — non-secret template tokens only, never OTP codes!), `lastAttemptAt`, `sentAt`, `createdAt`, `updatedAt`.
   - Deduplication: `notifyInquiryCreated` creates rows with deterministic `dedupeKey`:
     - Admin notification: `admin-notif:inquiry:${inquiryId}`
     - Customer SMS: `sms:inquiry:${inquiryId}:INQUIRY_CREATED_CUSTOMER:${customerMobile}`
     - Admin SMS: `sms:inquiry:${inquiryId}:INQUIRY_CREATED_ADMIN:${adminMobile}`
     If a row already exists with status `SENT`, it is never re-sent.

3. **Retry safety & error isolation:**
   - `notifyInquiryCreated` wraps all DB and provider calls in `try/catch` and never rethrows.
   - `POST /api/v1/admin/notifications/deliveries/:id/retry` only retries rows in `FAILED` status (returns `409 Conflict` if already `SENT` or currently `PENDING`), atomically increments `attemptCount`, updates `lastAttemptAt`, and records the new result (`SENT` or `FAILED`).
   - OTP SMS (`PASSWORD_RESET_OTP`) never persists raw OTP codes in `NotificationDelivery.payload`.

4. **Admin UI & navigation:**
   - Route `/admin/notifications` (protected with `INQUIRY_OPERATIONS` capability, matching `/admin/inquiries`).
   - Shows:
     - Unread count summary and «علامت‌گذاری همه به‌عنوان خوانده‌شده» button.
     - List of admin notifications with unread indicator, tracking code/summary, timestamp, «مشاهده استعلام» link (`/admin/inquiries/[id]`), and «خوانده شد» button.
     - SMS delivery log table/cards showing template label, masked phone (`0912***567`), provider, status badge (`موفق`, `ناموفق`, `در انتظار`, `ردشده`), attempt count, sanitized error summary, and «تلاش مجدد» button for failed items.
   - `AdminNavigation.tsx` gets `{ href: "/admin/notifications", label: "اعلان‌ها", icon: "notifications", capability: "INQUIRY_OPERATIONS" }` (using existing icon handling cleanly).
