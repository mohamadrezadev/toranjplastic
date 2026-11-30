# Design: Account Profile and SEO-Safe Search

## API & Security Boundaries
- `PATCH /api/v1/auth/me`: guarded by `AuthGuard` + `CsrfGuard` + `assertOrigin` + `@Header('Cache-Control', 'no-store')`. Validates `UpdateProfileDto` (`displayName` 2..80, optional `email` / `companyName`). Handles unique email `P2002` cleanly as `409 Conflict`.
- `POST /api/v1/auth/change-password`: guarded by `AuthGuard` + `CsrfGuard` + `assertOrigin` + `@Header('Cache-Control', 'no-store')`. Verifies `currentPassword` against `PasswordCredential.passwordHash`, validates `newPassword` (`10..128`), updates hash, revokes existing `AuthSession` rows, and issues a fresh session + CSRF pair so the user stays logged in on the current browser while all other sessions are invalidated.
- Public Search: `PaginationQueryDto` adds optional `q` (`@IsOptional() @IsString() @MaxLength(80)`). `PrismaContentRepository` adds case-insensitive `contains` filters on `name`/`title`, `summary`, and `slug` (strictly within `status: 'PUBLISHED'`).
- SEO: `publicCollectionMetadata` accepts `hasQuery?: boolean` to set `robots: { index: false, follow: true }` whenever `?q=...` is present, and `/search` always uses `robots: { index: false, follow: true }`.
- Admin Search: `AdminListQueryDto` & `AdminListQuery` add optional `q`; `AdminContent` pages add `<Input name="q" ... />` in `filters` and preserve `q` in `query` for `AdminPagination`.

## Rollback
No database schema migrations are required; reverting the commit restores previous behavior cleanly.
