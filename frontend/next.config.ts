import type { NextConfig } from "next";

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
  const umamiConnectOrigins =
    umamiOrigin === "https://cloud.umami.is"
      ? [umamiOrigin, "https://api-gateway.umami.dev", "https://api-gateway-eu.umami.dev", "https://gateway.umami.is"]
      : umamiOrigin
        ? [umamiOrigin]
        : [];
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
    ...umamiConnectOrigins,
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

export const PUBLIC_CACHE_CONTROL = "public, s-maxage=60, stale-while-revalidate=300";

export const PUBLIC_CACHEABLE_ROUTE_SOURCES = [
  "/",
  "/products",
  "/products/:slug*",
  "/injection-molding",
  "/injection-molding/:slug*",
  "/materials",
  "/materials/:path*",
  "/articles",
  "/articles/:path*",
  "/about",
  "/contact",
  "/privacy",
  "/terms",
] as const;

export type PublicCacheHeaderRule = {
  source: string;
  headers: SecurityHeaderEntry[];
};

/**
 * Emits bounded public Cache-Control headers strictly for explicitly enumerated
 * public content routes. Private routes (/account, /admin, /auth, /inquiry, /api, /search)
 * are never included and preserve their no-store / noindex protections.
 */
export function buildPublicCacheHeaders(): PublicCacheHeaderRule[] {
  return PUBLIC_CACHEABLE_ROUTE_SOURCES.map((source) => ({
    source,
    headers: [{ key: "Cache-Control", value: PUBLIC_CACHE_CONTROL }],
  }));
}

export type LegacyRedirectRule = {
  source: string;
  destination: string;
  statusCode: 301;
};

const MOVED_PRODUCT_SLUGS = [
  "broom-head",
  "toilet-brush",
  "car-wash-hose-connector",
  "broom-bushing",
  "broom-head-base",
  "pedal-bin",
] as const;

export type CanonicalHostRedirectRule = {
  source: string;
  has: Array<{ type: "host"; value: string }>;
  destination: string;
  statusCode: 301;
};

function isLocalOrIpHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  return (
    lower === "localhost" ||
    lower === "127.0.0.1" ||
    lower === "[::1]" ||
    lower === "::1" ||
    /^\d+\.\d+\.\d+\.\d+$/.test(lower)
  );
}

/** Builds a permanent 301 redirect from www.<apex> to the configured non-local origin. */
export function buildCanonicalHostRedirects(
  env: SecurityHeadersEnv = process.env,
): CanonicalHostRedirectRule[] {
  const raw = env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) return [];
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return [];
    const hostname = parsed.hostname.toLowerCase();
    if (!hostname || hostname.startsWith("www.") || isLocalOrIpHost(hostname)) return [];
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: `www.${hostname}` }],
        destination: `${parsed.origin}/:path*`,
        statusCode: 301,
      },
    ];
  } catch {
    return [];
  }
}

export const MALFORMED_CRAWL_REDIRECTS: LegacyRedirectRule[] = [
  { source: "/\\$", destination: "/", statusCode: 301 },
  { source: "/&", destination: "/", statusCode: 301 },
];

export const LEGACY_PRODUCT_TO_INJECTION_REDIRECTS: LegacyRedirectRule[] = MOVED_PRODUCT_SLUGS.map((slug) => ({
  source: `/products/${slug}`,
  destination: `/injection-molding/${slug}`,
  statusCode: 301,
}));

export const LEGACY_ARTICLE_REDIRECTS: LegacyRedirectRule[] = [
  {
    source: "/articles/plastic-injection-material-selection-guide",
    destination: "/articles/polymer-grade-mfi-guide",
    statusCode: 301,
  },
];

const DEFAULT_MEDIA_MAX_UPLOAD_BYTES = 10_485_760;
const MULTIPART_OVERHEAD_BYTES = 1_048_576;

function positiveInteger(name: string, value: string | undefined, fallback: number): number {
  const parsed = Number(value ?? fallback);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    throw new Error(`${name} must be a positive integer number of bytes.`);
  }
  return parsed;
}

const mediaMaxUploadBytes = positiveInteger(
  "MEDIA_MAX_UPLOAD_BYTES",
  process.env.MEDIA_MAX_UPLOAD_BYTES,
  DEFAULT_MEDIA_MAX_UPLOAD_BYTES,
);
const serverActionBodySizeLimit = positiveInteger(
  "MEDIA_SERVER_ACTION_BODY_SIZE_LIMIT_BYTES",
  process.env.MEDIA_SERVER_ACTION_BODY_SIZE_LIMIT_BYTES,
  mediaMaxUploadBytes + MULTIPART_OVERHEAD_BYTES,
);

if (serverActionBodySizeLimit <= mediaMaxUploadBytes) {
  throw new Error(
    "MEDIA_SERVER_ACTION_BODY_SIZE_LIMIT_BYTES must be greater than MEDIA_MAX_UPLOAD_BYTES to allow multipart overhead.",
  );
}

const publicMediaOrigin = process.env.MEDIA_PUBLIC_ORIGIN ?? "http://localhost:3001";
let mediaProtocol: "http" | "https" = "http";
let mediaHostname = "localhost";
let mediaPort: string | undefined = "3001";

try {
  const parsed = new URL(publicMediaOrigin);
  mediaProtocol = parsed.protocol.startsWith("https") ? "https" : "http";
  mediaHostname = parsed.hostname;
  mediaPort = parsed.port || undefined;
} catch {
  // fallback to defaults
}

const strapiMediaOrigin = process.env.STRAPI_MEDIA_ORIGIN ?? process.env.STRAPI_API_URL ?? "http://localhost:1337";
let strapiProtocol: "http" | "https" = "http";
let strapiHostname = "localhost";
let strapiPort: string | undefined = "1337";

try {
  const parsedStrapi = new URL(strapiMediaOrigin);
  strapiProtocol = parsedStrapi.protocol.startsWith("https") ? "https" : "http";
  strapiHostname = parsedStrapi.hostname;
  strapiPort = parsedStrapi.port || undefined;
} catch {
  // fallback to defaults
}

const s3Endpoints = [
  process.env.STRAPI_S3_ENDPOINT,
  process.env.STRAPI_S3_PUBLIC_URL,
  process.env.MEDIA_S3_ENDPOINT,
].filter((value): value is string => Boolean(value?.trim()));
const s3RemotePatterns: NonNullable<NextConfig["images"]>["remotePatterns"] = [];
const seenS3PatternKeys = new Set<string>();

for (const s3Endpoint of s3Endpoints) {
  try {
    const parsedS3 = new URL(s3Endpoint);
    const s3Protocol = parsedS3.protocol.startsWith("https") ? "https" : "http";
    const s3Port = parsedS3.port || undefined;
    const addPattern = (hostname: string) => {
      const key = `${s3Protocol}://${hostname}:${s3Port ?? ""}`;
      if (seenS3PatternKeys.has(key)) return;
      seenS3PatternKeys.add(key);
      s3RemotePatterns.push({
        protocol: s3Protocol,
        hostname,
        ...(s3Port ? { port: s3Port } : {}),
        pathname: "/**",
      });
    };
    addPattern(parsedS3.hostname);
    if (parsedS3.hostname && parsedS3.hostname !== "localhost" && !/^\d+\.\d+\.\d+\.\d+$/.test(parsedS3.hostname)) {
      addPattern(`*.${parsedS3.hostname}`);
    }
  } catch {
    // ignore invalid S3 endpoint URL
  }
}

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  htmlLimitedBots: /.*/,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: mediaProtocol,
        hostname: mediaHostname,
        ...(mediaPort ? { port: mediaPort } : {}),
        pathname: "/api/v1/media/public/**",
      },
      {
        protocol: strapiProtocol,
        hostname: strapiHostname,
        ...(strapiPort ? { port: strapiPort } : {}),
        pathname: "/uploads/**",
      },
      ...s3RemotePatterns,
    ],
  },
  async redirects() {
    return [
      ...buildCanonicalHostRedirects(process.env),
      ...MALFORMED_CRAWL_REDIRECTS,
      ...LEGACY_PRODUCT_TO_INJECTION_REDIRECTS,
      ...LEGACY_ARTICLE_REDIRECTS,
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: buildSecurityHeaders(process.env),
      },
    ];
  },
  experimental: {
    agentUpgrade: "security",
    serverActions: {
      bodySizeLimit: serverActionBodySizeLimit,
    },
  },
};

export default nextConfig;
