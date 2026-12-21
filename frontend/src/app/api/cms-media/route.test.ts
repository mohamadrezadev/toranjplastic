// @vitest-environment node
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";

describe("GET /api/cms-media", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env.STRAPI_S3_PUBLIC_URL = "https://s3.toranjplastic.ir/toranj-cms";
    process.env.STRAPI_S3_ENDPOINT = "http://minio:9000";
    process.env.STRAPI_MEDIA_ORIGIN = "https://cms.toranjplastic.ir";
    delete process.env.STRAPI_S3_INTERNAL_FETCH;
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.unstubAllGlobals();
  });

  it("streams an allowlisted raster image with nosniff and public cache headers without forwarding cookies", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(Uint8Array.from([82, 73, 70, 70]), {
        status: 200,
        headers: {
          "content-type": "image/webp; charset=binary",
          etag: '"abc123"',
        },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const request = new NextRequest(
      "https://www.toranjplastic.ir/api/cms-media?url=https%3A%2F%2Fs3.toranjplastic.ir%2Ftoranj-cms%2Fcms%2Fsample.webp",
      {
        headers: {
          cookie: "toranj_session=secret",
          authorization: "Bearer top-secret",
        },
      },
    );

    const response = await GET(request);
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("image/webp");
    expect(response.headers.get("x-content-type-options")).toBe("nosniff");
    expect(response.headers.get("cache-control")).toContain("public");
    expect(response.headers.get("etag")).toBe('"abc123"');

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [fetchedUrl, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(fetchedUrl).toBe("https://s3.toranjplastic.ir/toranj-cms/cms/sample.webp");
    expect(init.redirect).toBe("error");
    expect(init.headers).not.toHaveProperty("cookie");
    expect(init.headers).not.toHaveProperty("authorization");
  });

  it("supports internal S3 origin rewrite when STRAPI_S3_INTERNAL_FETCH=true", async () => {
    process.env.STRAPI_S3_INTERNAL_FETCH = "true";
    const fetchMock = vi.fn().mockResolvedValue(
      new Response("ok", { status: 200, headers: { "content-type": "image/png" } }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const request = new NextRequest(
      "https://www.toranjplastic.ir/api/cms-media?url=https%3A%2F%2Fs3.toranjplastic.ir%2Ftoranj-cms%2Fcms%2Fhero.png",
    );
    const response = await GET(request);
    expect(response.status).toBe(200);
    expect(response.headers.get("x-robots-tag")).toBe("noindex, nofollow");
    expect(fetchMock.mock.calls[0][0]).toBe("http://minio:9000/toranj-cms/cms/hero.png");
  });

  it("rejects unallowlisted origins to prevent SSRF", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const request = new NextRequest(
      "https://www.toranjplastic.ir/api/cms-media?url=http%3A%2F%2F169.254.169.254%2Flatest%2Fmeta-data",
    );
    const response = await GET(request);
    expect(response.status).toBe(403);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects missing, non-http, credentialed, and traversal URLs with 400", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const invalidInputs = [
      "https://www.toranjplastic.ir/api/cms-media",
      "https://www.toranjplastic.ir/api/cms-media?url=javascript:alert(1)",
      "https://www.toranjplastic.ir/api/cms-media?url=https%3A%2F%2Fuser%3Apass%40s3.toranjplastic.ir%2Fa.webp",
      "https://www.toranjplastic.ir/api/cms-media?url=https%3A%2F%2Fs3.toranjplastic.ir%2F..%2Fsecret.webp",
    ];

    for (const url of invalidInputs) {
      const response = await GET(new NextRequest(url));
      expect(response.status).toBe(400);
    }
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects image/svg+xml and non-image MIME types with 415", async () => {
    for (const mime of ["image/svg+xml", "text/html", "application/javascript"]) {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue(new Response("<svg/>", { status: 200, headers: { "content-type": mime } })),
      );
      const request = new NextRequest(
        "https://www.toranjplastic.ir/api/cms-media?url=https%3A%2F%2Fs3.toranjplastic.ir%2Ftoranj-cms%2Fbad.svg",
      );
      const response = await GET(request);
      expect(response.status).toBe(415);
    }
  });

  it("returns 504 on upstream timeout and 502 on upstream network/redirect errors", async () => {
    const timeoutErr = new DOMException("Timed out", "TimeoutError");
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(timeoutErr));
    const timeoutRes = await GET(
      new NextRequest("https://www.toranjplastic.ir/api/cms-media?url=https%3A%2F%2Fs3.toranjplastic.ir%2Fa.webp"),
    );
    expect(timeoutRes.status).toBe(504);

    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("redirect disallowed")));
    const netRes = await GET(
      new NextRequest("https://www.toranjplastic.ir/api/cms-media?url=https%3A%2F%2Fs3.toranjplastic.ir%2Fa.webp"),
    );
    expect(netRes.status).toBe(502);
  });
});
