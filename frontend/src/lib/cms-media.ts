export type CmsMediaEnv = Record<string, string | undefined>;

export const ALLOWED_RASTER_IMAGE_TYPES = new Set([
  "image/webp",
  "image/jpeg",
  "image/png",
  "image/avif",
  "image/gif",
]);

function parseHttpOrigin(raw: string | undefined): string | null {
  if (!raw?.trim()) return null;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
    if (parsed.username || parsed.password) return null;
    return parsed.origin;
  } catch {
    return null;
  }
}

export function getAllowedCmsMediaOrigins(env: CmsMediaEnv = process.env): string[] {
  const candidates = [
    env.STRAPI_S3_PUBLIC_URL,
    env.STRAPI_S3_ENDPOINT,
    env.STRAPI_MEDIA_ORIGIN,
    env.STRAPI_URL,
    env.STRAPI_API_URL,
  ];
  const origins = new Set<string>();
  for (const candidate of candidates) {
    const origin = parseHttpOrigin(candidate);
    if (origin) origins.add(origin);
  }
  return [...origins];
}

export function getConfiguredS3Origins(env: CmsMediaEnv = process.env): string[] {
  const origins = new Set<string>();
  for (const candidate of [env.STRAPI_S3_PUBLIC_URL, env.STRAPI_S3_ENDPOINT]) {
    const origin = parseHttpOrigin(candidate);
    if (origin) origins.add(origin);
  }
  return [...origins];
}

export function validateCmsMediaRequestUrl(
  rawUrl: string | null | undefined,
  env: CmsMediaEnv = process.env,
): { ok: true; url: URL } | { ok: false; status: 400 | 403; reason: string } {
  const trimmed = rawUrl?.trim();
  if (!trimmed) {
    return { ok: false, status: 400, reason: "Missing url query parameter" };
  }
  if (trimmed.includes("\0") || trimmed.includes("\\")) {
    return { ok: false, status: 400, reason: "Unsafe characters in url" };
  }
  if (/(?:^|[/?#\\])(?:\.\.|%2e%2e|%2e\.|\.%2e)(?:[/?#\\]|$)/i.test(trimmed)) {
    return { ok: false, status: 400, reason: "Path traversal is not allowed" };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { ok: false, status: 400, reason: "Invalid url" };
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return { ok: false, status: 400, reason: "Unsupported protocol" };
  }
  if (parsed.username || parsed.password) {
    return { ok: false, status: 400, reason: "Embedded credentials are not allowed" };
  }

  let decodedPath = parsed.pathname;
  try {
    decodedPath = decodeURIComponent(parsed.pathname);
  } catch {
    return { ok: false, status: 400, reason: "Malformed pathname encoding" };
  }
  if (
    decodedPath.includes("\0") ||
    decodedPath.includes("\\") ||
    decodedPath.split("/").some((segment) => segment === "..")
  ) {
    return { ok: false, status: 400, reason: "Path traversal is not allowed" };
  }

  const allowedOrigins = getAllowedCmsMediaOrigins(env);
  if (!allowedOrigins.includes(parsed.origin)) {
    return { ok: false, status: 403, reason: "Origin is not allowlisted" };
  }

  return { ok: true, url: parsed };
}

export function isAllowedCmsMediaUrl(rawUrl: string, env: CmsMediaEnv = process.env): boolean {
  return validateCmsMediaRequestUrl(rawUrl, env).ok;
}

export function shouldProxyCmsMediaUrl(rawUrl: string, env: CmsMediaEnv = process.env): boolean {
  if (env.STRAPI_MEDIA_PROXY_ENABLED === "false") return false;
  const validation = validateCmsMediaRequestUrl(rawUrl, env);
  if (!validation.ok) return false;

  if (env.STRAPI_MEDIA_PROXY_ENABLED === "true") {
    return true;
  }

  const s3Origins = getConfiguredS3Origins(env);
  return s3Origins.includes(validation.url.origin);
}

export const ALLOWED_CMS_MEDIA_WIDTHS = [400, 600, 800, 1200] as const;
export type CmsMediaWidth = (typeof ALLOWED_CMS_MEDIA_WIDTHS)[number];

export function parseCmsMediaWidth(raw: string | null | undefined): CmsMediaWidth | null {
  if (!raw?.trim()) return null;
  const parsed = Number(raw.trim());
  return (ALLOWED_CMS_MEDIA_WIDTHS as readonly number[]).includes(parsed)
    ? (parsed as CmsMediaWidth)
    : null;
}

export function toCmsMediaProxyPath(url: string, width?: CmsMediaWidth): string {
  const base = `/api/cms-media?url=${encodeURIComponent(url)}`;
  return width ? `${base}&w=${width}` : base;
}

export function resolveUpstreamCmsMediaUrl(validatedUrl: URL, env: CmsMediaEnv = process.env): string {
  if (env.STRAPI_S3_INTERNAL_FETCH === "true") {
    const publicOrigin = parseHttpOrigin(env.STRAPI_S3_PUBLIC_URL);
    const endpointOrigin = parseHttpOrigin(env.STRAPI_S3_ENDPOINT);
    if (publicOrigin && endpointOrigin && validatedUrl.origin === publicOrigin) {
      return `${endpointOrigin}${validatedUrl.pathname}${validatedUrl.search}`;
    }
  }
  return validatedUrl.toString();
}

export function isAllowedRasterImageType(contentType: string | null): string | null {
  if (!contentType) return null;
  const baseType = contentType.split(";")[0]?.trim().toLowerCase();
  if (!baseType || !ALLOWED_RASTER_IMAGE_TYPES.has(baseType)) {
    return null;
  }
  return baseType;
}
