# Tasks: Materials Family Filter, Article-to-Material Links, and Inquiry Attachments

- [x] 1. Add `?family=` filter bar with live published counters and `noindex` handling in `frontend/src/app/(public)/(content)/materials/page.tsx` and update `material-pages.test.tsx`.
- [x] 2. Add `frontend/src/lib/article-material-links.ts` and render related polymer family/subgrade links in `frontend/src/app/(public)/(content)/articles/[slug]/page.tsx`, plus tests in `article-pages.test.tsx`.
- [x] 3. Add `InquiryAttachment` model to `backend/prisma/schema.prisma`, create SQL migration, and regenerate Prisma client.
- [x] 4. Implement backend attachment upload, magic-byte validation, ownership-enforced customer download, and capability-enforced admin download in `backend/src/inquiries/`, plus unit/security failure tests.
- [x] 5. Add optional file attachment input to `/inquiry/injection`, wire upload in `actions.ts`, add private proxy download routes, and display attachments in `/account/inquiries/[id]` and `/admin/inquiries/[id]`.
- [x] 6. Run backend & frontend tests, typecheck, lint, `pnpm check:architecture`, archive OpenSpec change, and push to `main`.
