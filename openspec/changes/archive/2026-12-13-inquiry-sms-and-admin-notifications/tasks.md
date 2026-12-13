# Tasks: inquiry-sms-and-admin-notifications

## 1. Schema, Migration & Env Config
- [x] 1.1 Add `NotificationDeliveryStatus`, `AdminNotification`, and `NotificationDelivery` models (plus relations on `Inquiry`) to `backend/prisma/schema.prisma`.
- [x] 1.2 Create additive SQL migration `backend/prisma/migrations/20261213100000_inquiry_notifications_and_sms_logs/migration.sql` and run `pnpm --filter backend db:generate`.
- [x] 1.3 Document `KAVENEGAR_*` template/env options and comma-separated `ADMIN_NOTIFICATION_MOBILE` in `.env.example`.

## 2. Backend Kavenegar Provider, Persistence & Admin API
- [x] 2.1 Add `INQUIRY_CREATED_CUSTOMER` template kind and implement `KavenegarSmsProvider` (`verify/lookup.json`, timeout, token sanitization, secret-safe errors) and wire it in `notifications.module.ts`.
- [x] 2.2 Upgrade `NotificationService` to look up real inquiry owner contact info, persist deduplicated `AdminNotification` and `NotificationDelivery` records, support multiple comma-separated admin mobiles, never store raw OTP tokens, and isolate all errors from inquiry creation.
- [x] 2.3 Add `AdminNotificationsController` (`GET /admin/notifications`, `POST /admin/notifications/:id/read`, `POST /admin/notifications/read-all`, `POST /admin/notifications/deliveries/:id/retry`) guarded by `INQUIRY_OPERATIONS` capability.
- [x] 2.4 Add/update backend unit tests (`kavenegar-sms.provider.spec.ts`, `notifications.service.spec.ts`).

## 3. Frontend Admin Notifications Page & Navigation
- [x] 3.1 Add `frontend/src/features/admin-notifications/` (types, api, actions) following monorepo feature boundaries.
- [x] 3.2 Add `/admin/notifications` page (unread summary, notification list linking to `/admin/inquiries/[id]`, mark read / mark all read, SMS delivery status table with safe retry button) and link it in `AdminNavigation.tsx`.
- [x] 3.3 Add unit/component tests for admin notifications page and verify accessibility (`axe`).

## 4. Verification
- [x] 4.1 Run `pnpm --filter backend test`, `pnpm --filter backend typecheck`, `pnpm --filter backend build`.
- [x] 4.2 Run `pnpm --filter frontend test`, `pnpm --filter frontend lint`, `pnpm --filter frontend typecheck`, `pnpm check:architecture`, and `pnpm --filter frontend build`.
- [x] 4.3 Run `openspec validate inquiry-sms-and-admin-notifications` and mark completed tasks `[x]`.
