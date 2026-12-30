# Design: IndexNow Verification & Revalidation Ping

## Components
1. **Key File:** `frontend/public/8f3c9d4e7a1b20654c8e9f1a2b3d4e5f.txt` containing `8f3c9d4e7a1b20654c8e9f1a2b3d4e5f`. (Overridable via `INDEXNOW_KEY` environment variable if rotated.)
2. **Helper:** `frontend/src/lib/indexnow.ts` exporting `INDEXNOW_DEFAULT_KEY`, `submitIndexNow(paths, options?)`:
   - Filters `paths` to public HTML routes (excludes `/sitemap.xml`, `/api/`, `/admin`, `/auth`, `/account`, `/inquiry`).
   - Posts `{ host, key, keyLocation, urlList }` to `https://api.indexnow.org/indexnow` with `AbortSignal.timeout(4000)`.
   - Never throws on network or HTTP errors.
3. **Hook:** `frontend/src/app/api/revalidate/route.ts` calls `void submitIndexNow(paths)` after `revalidatePath` / `revalidateTag` succeeds.

## Verification
- `frontend/src/lib/indexnow.test.ts` testing payload formatting, private/sitemap filtering, and fail-safe error handling.
- Existing `frontend/src/app/api/revalidate/route.test.ts` continues to pass.
