import { describe, expect, it } from "vitest";
import {
  parseCmsMediaWidth,
  toCmsMediaProxyPath,
  validateCmsMediaRequestUrl,
} from "./cms-media";

describe("cms-media helpers", () => {
  it("parses only allowlisted widths and rejects arbitrary values", () => {
    expect(parseCmsMediaWidth("400")).toBe(400);
    expect(parseCmsMediaWidth("600")).toBe(600);
    expect(parseCmsMediaWidth("800")).toBe(800);
    expect(parseCmsMediaWidth("1200")).toBe(1200);
    expect(parseCmsMediaWidth("9999")).toBeNull();
    expect(parseCmsMediaWidth("0")).toBeNull();
    expect(parseCmsMediaWidth("-100")).toBeNull();
    expect(parseCmsMediaWidth("abc")).toBeNull();
    expect(parseCmsMediaWidth(null)).toBeNull();
  });

  it("builds proxy paths with optional allowlisted width", () => {
    const raw = "https://s3.toranjplastic.ir/toranj-cms/cover.webp";
    expect(toCmsMediaProxyPath(raw)).toBe(
      "/api/cms-media?url=https%3A%2F%2Fs3.toranjplastic.ir%2Ftoranj-cms%2Fcover.webp",
    );
    expect(toCmsMediaProxyPath(raw, 600)).toBe(
      "/api/cms-media?url=https%3A%2F%2Fs3.toranjplastic.ir%2Ftoranj-cms%2Fcover.webp&w=600",
    );
  });

  it("rejects non-allowlisted origins and path traversal", () => {
    const env = { STRAPI_S3_PUBLIC_URL: "https://s3.toranjplastic.ir" };
    expect(
      validateCmsMediaRequestUrl("https://s3.toranjplastic.ir/toranj-cms/cover.webp", env).ok,
    ).toBe(true);
    expect(validateCmsMediaRequestUrl("https://evil.example/cover.webp", env)).toMatchObject({
      ok: false,
      status: 403,
    });
    expect(
      validateCmsMediaRequestUrl("https://s3.toranjplastic.ir/../secret.webp", env),
    ).toMatchObject({ ok: false, status: 400 });
  });
});
