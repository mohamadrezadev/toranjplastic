# Tasks: Add Account Profile and SEO-Safe Search

- [x] 1.1 Add `UpdateProfileDto` and `ChangePasswordDto` in `backend/src/identity/dto/profile.dto.ts`
- [x] 1.2 Implement `PATCH /api/v1/auth/me` and `POST /api/v1/auth/change-password` in `IdentityController` and `IdentityService` with unit tests
- [x] 1.3 Add `/account/profile` page, navigation link, and server actions in `frontend/src/app/account/` and `frontend/src/components/account/`
- [x] 2.1 Add optional `q` query filtering to `backend/src/content/` (`PaginationQueryDto`, `PrismaContentRepository`) and `backend/src/admin-content/` (`AdminListQueryDto`, repositories)
- [x] 2.2 Add public search bar on `/products`, `/materials`, `/injection-molding`, `/articles`, add `/search` page with `noindex, follow`, and add `q` search input to admin content list pages
- [x] 3.1 Run backend & frontend tests, typecheck, lint, `pnpm check:architecture`, archive OpenSpec change, and push to `main`
