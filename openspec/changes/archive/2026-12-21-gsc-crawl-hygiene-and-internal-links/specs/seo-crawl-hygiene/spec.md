# Delta Spec: seo-crawl-hygiene

## ADDED Requirements

### Requirement: Media Endpoints Emit X-Robots-Tag Noindex
Public media proxy and asset endpoints (`/api/cms-media` in `frontend/` and `/api/v1/media/public/:id/:variant` in `backend/`) MUST emit `X-Robots-Tag: noindex, nofollow` on `200 OK` responses so search crawlers can still fetch images for page rendering without indexing media endpoints as standalone pages.

#### Scenario: Fetching /api/cms-media returns X-Robots-Tag noindex
- **WHEN** a client or crawler requests a valid allowlisted image from `/api/cms-media`
- **THEN** the response includes `X-Robots-Tag: noindex, nofollow` alongside `Cache-Control` and `X-Content-Type-Options: nosniff`.

#### Scenario: Fetching backend public media variant returns X-Robots-Tag noindex
- **WHEN** a client or crawler requests `/api/v1/media/public/:id/:variant`
- **THEN** the response includes `X-Robots-Tag: noindex, nofollow`.
