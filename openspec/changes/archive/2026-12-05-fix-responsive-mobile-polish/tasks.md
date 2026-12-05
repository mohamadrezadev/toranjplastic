# Tasks: Fix Responsive Mobile & RTL Polish

- [x] 1. Fix Customer Portal mobile header overlap at `360px` and bottom navigation tab clipping at `360px`/`390px` in `frontend/src/components/account/CustomerPortalShell.module.css`.
- [x] 2. Fix Admin Content `.tableWrap` nested vertical scrollbar and cell ellipsis in `frontend/src/components/admin/AdminContent.module.css`.
- [x] 3. Add `/search` link to `frontend/src/components/navigation/MobileNavigation.tsx` for mobile/tablet parity (`360`, `390`, `768`).
- [x] 4. Replace Bidi-mirrored carousel arrows with explicit outward SVG chevrons in `frontend/src/components/content/DetailHeroMedia.tsx` and `frontend/src/components/content/InteractiveGallery.tsx`, and remove rigid mobile `min-height: 19rem` on `.detailMedia` in `frontend/src/components/content/Content.module.css`.
- [x] 5. Run unit/a11y tests (`customer-portal.test.tsx`, `admin-content.test.tsx`, `navigation.test.tsx`, `ContentPage.test.tsx`), `typecheck`, `lint`, and `pnpm check:architecture`.
- [x] 6. Commit, push to `main`, and archive OpenSpec change `fix-responsive-mobile-polish`.
