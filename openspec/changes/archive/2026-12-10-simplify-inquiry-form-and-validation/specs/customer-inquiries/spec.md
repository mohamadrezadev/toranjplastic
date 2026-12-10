# customer-inquiries Delta Specification

## ADDED Requirements

### Requirement: Readable tracking code and structured category linkage
Every newly created inquiry SHALL receive a unique readable `trackingCode` (e.g. `TRJ-XXXXXX`) persisted atomically and returned in customer and admin inquiry DTOs. Product inquiries SHALL derive and validate `categoryId` against the published product's category when provided.

#### Scenario: Customer creates a product inquiry with category validation
- **WHEN** an authenticated customer creates a product inquiry referencing a published product belonging to a category
- **THEN** the backend SHALL persist the product's `categoryId` and a unique `trackingCode`, and SHALL reject mismatched `categoryId` values with HTTP 400

### Requirement: Idempotent submission and short-window duplicate protection
Inquiry creation endpoints SHALL accept an optional `idempotencyKey` scoped per owner (`(ownerId, idempotencyKey)` unique). Replaying a request with an already-committed `idempotencyKey` SHALL return the existing inquiry without creating a duplicate row or re-triggering notifications. Additionally, submitting a substantially identical request (same owner, type, and target/content) within a short cooldown window (5 minutes) without a matching `idempotencyKey` SHALL return HTTP 409 (`INQUIRY_DUPLICATE_RECENT`) identifying the existing inquiry and `trackingCode` and log a metadata-only audit event.

#### Scenario: Network retry replays the same idempotencyKey
- **WHEN** a client sends the same valid payload and `idempotencyKey` twice
- **THEN** the backend SHALL return the single created inquiry both times without creating a second inquiry or sending duplicate notifications

#### Scenario: Customer submits an identical inquiry within 5 minutes
- **WHEN** the same owner submits a new request with a different key that matches their own inquiry created in the last 5 minutes
- **THEN** the backend SHALL return HTTP 409 (`INQUIRY_DUPLICATE_RECENT`) with `existingInquiryId` and `trackingCode` and SHALL NOT create a duplicate row

### Requirement: Low-friction anti-spam validation, rate limiting, and suspicious-event auditing
Inquiry creation endpoints SHALL enforce meaningful minimum lengths on free-text required fields, reject non-empty honeypot submissions (`website`), and apply sliding-window rate limits per authenticated owner and per IP ceiling without penalizing distinct legitimate customers sharing a corporate NAT IP under normal usage. Blocked spam, rate-limit, and duplicate attempts SHALL emit metadata-only `SecurityAuditEvent` rows without personal data, and SMS/notification failures MUST NEVER prevent or roll back inquiry creation.

#### Scenario: Bot fills the hidden honeypot field
- **WHEN** a request submits a non-empty `website` honeypot field
- **THEN** the backend SHALL reject the request with HTTP 400 (`INQUIRY_INVALID_SUBMISSION`), persist no inquiry, and write an `INQUIRY_SPAM_BLOCKED` audit event without PII

#### Scenario: Owner exceeds submission rate limit
- **WHEN** a single owner exceeds the configured inquiry submission threshold within the rate window
- **THEN** the backend SHALL return HTTP 429 (`INQUIRY_RATE_LIMITED`) and write an `INQUIRY_RATE_LIMITED` audit event without creating an inquiry
