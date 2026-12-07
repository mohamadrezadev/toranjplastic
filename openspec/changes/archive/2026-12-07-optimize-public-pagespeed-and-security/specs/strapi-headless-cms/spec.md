## ADDED Requirements

### Requirement: Hardened same-origin public CMS media proxy
The Next.js frontend SHALL expose `GET /api/cms-media?url=<encodedUrl>` to proxy public CMS/S3 raster images over the application origin. The endpoint SHALL enforce an exact origin allowlist derived from configured Strapi/S3 environment variables (`STRAPI_S3_PUBLIC_URL`, `STRAPI_S3_ENDPOINT`, `STRAPI_MEDIA_ORIGIN`, `STRAPI_URL`, `STRAPI_API_URL`), reject non-HTTP(S) schemes, embedded credentials, or path traversal segments, disable HTTP redirects (`redirect: "error"`), forward NO incoming cookies or authorization headers, verify an explicit raster image `Content-Type` allowlist (`image/webp`, `image/jpeg`, `image/png`, `image/avif`, `image/gif`, excluding `image/svg+xml`), enforce an upstream timeout, and return `X-Content-Type-Options: nosniff` with public cache directives.

#### Scenario: Valid allowlisted CMS image is requested through the proxy
- **WHEN** a client requests `GET /api/cms-media?url=...` with a URL whose origin matches an allowlisted CMS/S3 origin and the upstream returns `200 OK` with `image/webp`
- **THEN** the endpoint SHALL stream the image bytes with `X-Content-Type-Options: nosniff`, the verified `Content-Type`, and public `Cache-Control` headers.

#### Scenario: Unallowlisted origin or unsafe URL is rejected (negative security)
- **WHEN** a client requests `GET /api/cms-media?url=...` with a missing URL, a non-HTTP(S) scheme, embedded `user:pass@` credentials, `..` traversal, or an origin not in the configured allowlist
- **THEN** the endpoint SHALL reject the request with HTTP `400` or `403` without issuing an upstream fetch.

#### Scenario: Upstream returns SVG, HTML, redirect, or times out (negative security)
- **WHEN** an allowlisted upstream responds with `image/svg+xml`, `text/html`, a redirect, or exceeds the timeout limit
- **THEN** the endpoint SHALL reject or fail closed (`415`, `502`, or `504`) without executing scripts, following redirects, or leaking credentials/cookies.

### Requirement: Strapi media URL rewriting for configured S3 origins
When S3 public/endpoint origins are configured (`STRAPI_S3_PUBLIC_URL` or `STRAPI_S3_ENDPOINT`, unless `STRAPI_MEDIA_PROXY_ENABLED=false`), `formatImageUrl` in the Strapi client SHALL rewrite matching featured images and inline rich-text image block URLs to `/api/cms-media?url=...` so public browsers and Lighthouse crawlers load images from the reliable application origin without direct S3 timeouts, while preserving default local `/uploads/...` URL behavior when S3 origins are unconfigured.

#### Scenario: Article carries an S3-hosted featured image or inline block image
- **WHEN** `STRAPI_S3_PUBLIC_URL` matches an article's `featuredImage` or rich-text `image` block URL
- **THEN** the mapped `StrapiArticle` SHALL expose `/api/cms-media?url=...` for those images.
