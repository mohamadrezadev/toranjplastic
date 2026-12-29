## 1. Implementation

- [x] 1.1 Add `trackPhoneClickEvent` and `trackInquirySubmitEvent` to `frontend/src/lib/analytics.ts`.
- [x] 1.2 Create `TrackedTelLink` in `frontend/src/components/navigation/TrackedTelLink.tsx` and wire it in `Footer.tsx` and `contact/page.tsx`.
- [x] 1.3 Wire `trackInquirySubmitEvent` into `InquiryForm.tsx` on valid form submission.
- [x] 1.4 Add unit tests for `analytics.ts` in `frontend/src/lib/analytics.test.ts`.

## 2. Verification

- [x] 2.1 Run `pnpm --filter frontend test`, `pnpm --filter frontend typecheck`, `pnpm check:architecture`, and `pnpm --filter frontend build`.
