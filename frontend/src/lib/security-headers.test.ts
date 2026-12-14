// @vitest-environment node
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { buildSecurityHeaders } from "../../next.config";

function headerMap(entries: Array<{ key: string; value: string }>): Record<string, string> {
  return Object.fromEntries(entries.map((entry) => [entry.key, entry.value]));
}

describe("buildSecurityHeaders", () => {
  it("emits hardened production HTTPS headers with configured origins and without unsafe-eval", () => {
    const headers = headerMap(
      buildSecurityHeaders({
        NODE_ENV: "production",
        NEXT_PUBLIC_SITE_URL: "https://www.toranjplastic.ir",
        NEXT_PUBLIC_API_URL: "https://api.toranjplastic.ir/api/v1",
        MEDIA_PUBLIC_ORIGIN: "https://media.toranjplastic.ir",
        STRAPI_S3_PUBLIC_URL: "https://s3.toranjplastic.ir/toranj-cms",
        NEXT_PUBLIC_UMAMI_SCRIPT_URL: "https://analytics.toranjplastic.ir/script.js",
      }),
    );

    expect(headers["Strict-Transport-Security"]).toBe("max-age=63072000; includeSubDomains");
    expect(headers["Cross-Origin-Opener-Policy"]).toBe("same-origin");
    expect(headers["X-Frame-Options"]).toBe("DENY");
    expect(headers["X-Content-Type-Options"]).toBe("nosniff");
    expect(headers["Referrer-Policy"]).toBe("strict-origin-when-cross-origin");
    expect(headers["Permissions-Policy"]).toBe("camera=(), microphone=(), geolocation=()");

    const csp = headers["Content-Security-Policy"];
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("upgrade-insecure-requests");
    expect(csp).not.toContain("'unsafe-eval'");
    expect(csp).toContain("script-src 'self' 'unsafe-inline' https://analytics.toranjplastic.ir");
    expect(csp).toContain("img-src 'self' data: blob: https://media.toranjplastic.ir https://s3.toranjplastic.ir");
    expect(csp).toContain("connect-src 'self' https://api.toranjplastic.ir https://analytics.toranjplastic.ir");
  });

  it("omits upgrade-insecure-requests on HTTP localhost and permits unsafe-eval only outside production", () => {
    const headers = headerMap(
      buildSecurityHeaders({
        NODE_ENV: "development",
        NEXT_PUBLIC_SITE_URL: "http://localhost:3000",
        NEXT_PUBLIC_API_URL: "http://localhost:3001/api/v1",
      }),
    );

    const csp = headers["Content-Security-Policy"];
    expect(csp).not.toContain("upgrade-insecure-requests");
    expect(csp).toContain("'unsafe-eval'");
    expect(csp).toContain("connect-src 'self' http://localhost:3001");
  });

  it("allows Umami Cloud ingestion gateways in connect-src when cloud.umami.is is configured", () => {
    const headers = headerMap(
      buildSecurityHeaders({
        NODE_ENV: "production",
        NEXT_PUBLIC_SITE_URL: "https://toranjplastic.ir",
        NEXT_PUBLIC_API_URL: "https://api.toranjplastic.ir/api/v1",
        NEXT_PUBLIC_UMAMI_SCRIPT_URL: "https://cloud.umami.is/script.js",
      }),
    );

    const csp = headers["Content-Security-Policy"];
    expect(csp).toContain("script-src 'self' 'unsafe-inline' https://cloud.umami.is");
    expect(csp).toContain(
      "connect-src 'self' https://api.toranjplastic.ir https://cloud.umami.is https://api-gateway.umami.dev https://api-gateway-eu.umami.dev https://gateway.umami.is",
    );
  });

  it("keeps next.config.ts self-contained with no ./src imports so Docker runner boots cleanly", () => {
    const nextConfigSource = readFileSync(join(process.cwd(), "next.config.ts"), "utf8");
    expect(nextConfigSource).not.toMatch(/from\s+["']\.\.?\/src\//);
  });
});
