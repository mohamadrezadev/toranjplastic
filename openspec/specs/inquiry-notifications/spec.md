# inquiry-notifications Specification

## Purpose
TBD - created by archiving change inquiry-sms-and-admin-notifications. Update Purpose after archive.
## Requirements
### Requirement: Customer and admin inquiry creation SMS
After an inquiry is durably created, the backend SHALL dispatch a confirmation SMS to the inquiry owner's normalized mobile number including the inquiry `trackingCode` and an alert SMS to the deduplicated union of active `ADMIN`/`SALES` users' mobile numbers from the database and configured valid mobiles from `ADMIN_NOTIFICATION_MOBILE`. If the database staff lookup fails, delivery SHALL fall back safely to `ADMIN_NOTIFICATION_MOBILE` without blocking inquiry creation.

#### Scenario: Successful inquiry dispatches customer and admin SMS
- **WHEN** an inquiry with `trackingCode` `TRJ-AB23CD` is created and the SMS provider succeeds
- **THEN** both `INQUIRY_CREATED_CUSTOMER` and `INQUIRY_CREATED_ADMIN` deliveries SHALL be recorded as `SENT` with unique `dedupeKey` values and masked phone numbers

#### Scenario: SMS provider failure never fails inquiry creation
- **WHEN** the SMS provider throws or returns a failure response
- **THEN** inquiry creation SHALL still succeed, the delivery SHALL be recorded as `FAILED` with a sanitized error message, and no API key or raw secret SHALL appear in logs or database errors

### Requirement: In-panel admin notification on new inquiry
The backend SHALL create an `AdminNotification` record linked to the newly created inquiry (`href = /admin/inquiries/<id>`) deduplicated by `dedupeKey`.

#### Scenario: Admin views and marks notifications as read
- **WHEN** an authorized admin or sales operator opens `/admin/notifications`
- **THEN** new inquiry notifications SHALL appear with links to `/admin/inquiries/<id>` and actions to mark individual or all notifications as read

### Requirement: Kavenegar VerifyLookup adapter
When `SMS_PROVIDER=kavenegar` and `KAVENEGAR_API_KEY` (or `SMS_API_KEY`) is configured, the backend SHALL send SMS via Kavenegar's `verify/lookup.json` API using env-configured template names and token sanitization.

#### Scenario: Missing credentials fall back safely to mock provider
- **WHEN** `SMS_PROVIDER` is unset/`mock` or no API key is provided
- **THEN** the system SHALL use `MockSmsProvider` without attempting external HTTP calls

### Requirement: Safe controlled retry and deduplication
The backend SHALL expose `POST /api/v1/admin/notifications/deliveries/:id/retry` for authorized operators to retry `FAILED` SMS deliveries without duplicating `SENT` deliveries.

#### Scenario: Retry succeeds on a previously failed delivery
- **WHEN** an authorized admin retries a `FAILED` delivery and the SMS provider succeeds
- **THEN** the delivery status SHALL become `SENT`, `attemptCount` SHALL increment, and `sentAt` SHALL be set

#### Scenario: Retrying an already sent delivery is rejected
- **WHEN** an admin attempts to retry a delivery whose status is already `SENT`
- **THEN** the backend SHALL return `409 Conflict` and MUST NOT invoke the SMS provider

### Requirement: Responsive SMS delivery history table
The `/admin/notifications` SMS delivery history table SHALL apply proportional non-equal 7-column widths at desktop widths (`1056px` and `1280px`) giving wider space to template/error and date-time columns while keeping the attempt count compact, SHALL isolate masked recipients and providers with `DirectionalData`, SHALL prevent desktop container horizontal overflow, and SHALL switch to readable mobile cards at `<= 48rem` (`360px`, `390px`, and `768px`) in light and dark RTL themes.

#### Scenario: Admin views SMS delivery history on desktop and mobile
- **WHEN** an authorized admin or sales operator opens `/admin/notifications` in light or dark theme at `360`, `390`, `768`, `1056`, or `1280` pixels
- **THEN** the desktop table SHALL render proportional column widths with zero horizontal container overflow and narrow viewports (`<= 48rem`) SHALL present mobile cards without document-level horizontal overflow

