import type { NextConfig } from "next";
import { LEGACY_PRODUCT_TO_INJECTION_REDIRECTS } from "./src/lib/legacy-redirects";
import { buildSecurityHeaders } from "./src/lib/security-headers";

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
    return LEGACY_PRODUCT_TO_INJECTION_REDIRECTS;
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
