## ADDED Requirements

### Requirement: Owner-scoped customer inquiry summary
The backend SHALL expose an authenticated, owner-scoped `GET /api/v1/inquiries/summary` endpoint returning `{ total, open, quoted }` with `Cache-Control: no-store`, where `total` counts all inquiries owned by the current account, `open` counts only that owner's inquiries in active statuses (`SUBMITTED`, `UNDER_REVIEW`, `NEED_MORE_INFO`, `QUOTED`, `ACCEPTED`, `IN_PROGRESS`), and `quoted` counts that owner's `QUOTED` inquiries.

#### Scenario: Authenticated owner requests inquiry summary
- **WHEN** an authenticated account calls `GET /api/v1/inquiries/summary`
- **THEN** the backend SHALL scope all counts strictly to `ownerId` and return `{ total, open, quoted }` without internal notes, assignee data, or another user's inquiry counts

#### Scenario: Unauthenticated caller requests inquiry summary
- **WHEN** an unauthenticated request calls `GET /api/v1/inquiries/summary`
- **THEN** the backend SHALL reject the request with HTTP `401`
