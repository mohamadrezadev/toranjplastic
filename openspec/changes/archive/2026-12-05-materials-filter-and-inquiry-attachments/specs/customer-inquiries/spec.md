## ADDED Requirements

### Requirement: Customers can attach validated part photos or drawings to injection inquiries with strict private access
Authenticated customers SHALL be able to attach optional image/PDF files (`image/jpeg`, `image/png`, `image/webp`, `application/pdf`, max 10 MB, max 5 files per inquiry) to their own inquiries, and only the inquiry owner or authorized staff SHALL be able to download them with `Cache-Control: private, no-store`.

#### Scenario: Customer uploads a valid image or PDF attachment to their injection inquiry
- **WHEN** an authenticated customer submits `/inquiry/injection` with a valid PNG/JPEG/WebP/PDF file (or uploads via `POST /api/v1/inquiries/:id/attachments`)
- **THEN** the backend validates magic bytes, stores the file in private media storage, and lists the attachment metadata (without `storageKey`) on `/account/inquiries/:id` and `/admin/inquiries/:id`.

#### Scenario: Non-owner or invalid file upload is rejected server-side
- **WHEN** a customer attempts to upload to or download an attachment from another customer's inquiry, OR uploads a spoofed/disallowed file type (e.g., `.html`/`.exe`/script)
- **THEN** the backend rejects non-owner access with `404` and rejects invalid file types with `400` without persisting any file or leaking `InternalNote` or storage paths.
