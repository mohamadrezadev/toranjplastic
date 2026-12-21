# Delta Spec: public-visual-experience

## ADDED Requirements

### Requirement: Optimized Static Banner Asset Budget
Static raster banner assets under `frontend/public/branding/banners/` used in homepage cards (including `materials.webp`) MUST be sized and compressed appropriately (< 40 KB for `materials.webp`) so cold-load card images remain lightweight across mobile (`360px`, `390px`) and desktop (`768px`, `1280px`) viewports.

#### Scenario: Verifying materials.webp asset weight
- **WHEN** `frontend/public/branding/banners/materials.webp` is inspected on disk
- **THEN** its file size is under `40 KB` (`40960` bytes) and it remains a valid WebP image.
