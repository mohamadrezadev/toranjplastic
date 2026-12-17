// @vitest-environment node
import { describe, expect, it } from "vitest";
import nextConfig, { buildCanonicalHostRedirects, LEGACY_ARTICLE_REDIRECTS, LEGACY_PRODUCT_TO_INJECTION_REDIRECTS } from "../../next.config";

describe("LEGACY_PRODUCT_TO_INJECTION_REDIRECTS", () => {
  it("maps all 6 moved product slugs to /injection-molding/<slug> with 301 status", () => {
    expect(LEGACY_PRODUCT_TO_INJECTION_REDIRECTS).toEqual([
      { source: "/products/broom-head", destination: "/injection-molding/broom-head", statusCode: 301 },
      { source: "/products/toilet-brush", destination: "/injection-molding/toilet-brush", statusCode: 301 },
      {
        source: "/products/car-wash-hose-connector",
        destination: "/injection-molding/car-wash-hose-connector",
        statusCode: 301,
      },
      { source: "/products/broom-bushing", destination: "/injection-molding/broom-bushing", statusCode: 301 },
      { source: "/products/broom-head-base", destination: "/injection-molding/broom-head-base", statusCode: 301 },
      { source: "/products/pedal-bin", destination: "/injection-molding/pedal-bin", statusCode: 301 },
    ]);
  });
});

describe("LEGACY_ARTICLE_REDIRECTS", () => {
  it("permanently redirects the removed seed article slug to polymer-grade-mfi-guide", () => {
    expect(LEGACY_ARTICLE_REDIRECTS).toEqual([
      {
        source: "/articles/plastic-injection-material-selection-guide",
        destination: "/articles/polymer-grade-mfi-guide",
        statusCode: 301,
      },
    ]);
  });
});

describe("buildCanonicalHostRedirects", () => {
  it("emits a 301 redirect from www.<host> to the configured apex origin", () => {
    expect(buildCanonicalHostRedirects({ NEXT_PUBLIC_SITE_URL: "https://toranjplastic.ir" })).toEqual([
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.toranjplastic.ir" }],
        destination: "https://toranjplastic.ir/:path*",
        statusCode: 301,
      },
    ]);
  });

  it("skips local, IP, missing, invalid, and already-www origins", () => {
    expect(buildCanonicalHostRedirects({})).toEqual([]);
    expect(buildCanonicalHostRedirects({ NEXT_PUBLIC_SITE_URL: "http://localhost:3000" })).toEqual([]);
    expect(buildCanonicalHostRedirects({ NEXT_PUBLIC_SITE_URL: "http://127.0.0.1:3000" })).toEqual([]);
    expect(buildCanonicalHostRedirects({ NEXT_PUBLIC_SITE_URL: "https://www.toranjplastic.ir" })).toEqual([]);
    expect(buildCanonicalHostRedirects({ NEXT_PUBLIC_SITE_URL: "not-a-url" })).toEqual([]);
  });
});

describe("initial HTML metadata rendering config", () => {
  it("forces blocking <head> metadata for all user agents via htmlLimitedBots", () => {
    expect(nextConfig.htmlLimitedBots).toBeInstanceOf(RegExp);
    expect(nextConfig.htmlLimitedBots?.test("Googlebot/2.1")).toBe(true);
    expect(nextConfig.htmlLimitedBots?.test("Google-InspectionTool")).toBe(true);
    expect(nextConfig.htmlLimitedBots?.test("Mozilla/5.0")).toBe(true);
  });
});
