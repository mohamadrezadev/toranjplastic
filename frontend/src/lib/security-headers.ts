export type SecurityHeaderEntry = {
  key: string;
  value: string;
};

export type SecurityHeadersEnv = Record<string, string | undefined>;

function extractOrigin(raw: string | undefined): string | null {
  if (!raw?.trim()) return null;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
    return parsed.origin;
  } catch {
    return null;
  }
}

function collectOrigins(values: Array<string | undefined>): string[] {
  const seen = new Set<string>();
  for (const value of values) {
    const origin = extractOrigin(value);
    if (origin) seen.add(origin);
  }
  return [...seen];
}

export function buildSecurityHeaders(env: SecurityHeadersEnv = process.env): SecurityHeaderEntry[] {
  const isDev = env.NODE_ENV !== "production";
  const siteOrigin = extractOrigin(env.NEXT_PUBLIC_SITE_URL) ?? "";
  const isHttpsSite = siteOrigin.startsWith("https://");

  const umamiOrigin = extractOrigin(env.NEXT_PUBLIC_UMAMI_SCRIPT_URL);
  const apiOrigins = collectOrigins([env.NEXT_PUBLIC_API_URL]);
  const mediaOrigins = collectOrigins([
    env.MEDIA_PUBLIC_ORIGIN,
    env.STRAPI_MEDIA_ORIGIN,
    env.STRAPI_API_URL,
    env.STRAPI_S3_ENDPOINT,
    env.STRAPI_S3_PUBLIC_URL,
    env.MEDIA_S3_ENDPOINT,
  ]);

  const scriptSrc = [
    "'self'",
    "'unsafe-inline'",
    ...(isDev ? ["'unsafe-eval'"] : []),
    ...(umamiOrigin ? [umamiOrigin] : []),
  ];
  const imgSrc = ["'self'", "data:", "blob:", ...mediaOrigins];
  const connectSrc = [
    "'self'",
    ...apiOrigins,
    ...(umamiOrigin ? [umamiOrigin] : []),
  ];

  const cspDirectives = [
    "default-src 'self'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "object-src 'none'",
    `script-src ${scriptSrc.join(" ")}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src ${imgSrc.join(" ")}`,
    "font-src 'self' data:",
    `connect-src ${connectSrc.join(" ")}`,
    ...(isHttpsSite ? ["upgrade-insecure-requests"] : []),
  ];

  return [
    { key: "Content-Security-Policy", value: cspDirectives.join("; ") },
    { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
    { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  ];
}
