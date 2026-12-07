// @vitest-environment node
import { describe, expect, it } from "vitest";
import { LEGACY_PRODUCT_TO_INJECTION_REDIRECTS } from "./legacy-redirects";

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
