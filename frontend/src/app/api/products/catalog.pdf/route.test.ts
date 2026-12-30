import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";

describe("GET /api/products/catalog.pdf", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("streams the catalog PDF from backend with safe headers and optional category", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d]), {
        status: 200,
        headers: {
          "content-type": "application/pdf",
          "content-disposition": 'attachment; filename="toranj-plastic-catalog-kitchenware.pdf"',
          "cache-control": "public, max-age=300, stale-while-revalidate=600",
        },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const response = await GET(new Request("https://toranjplastic.ir/api/products/catalog.pdf?category=kitchenware"));
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/public\/content\/products\/catalog\.pdf\?category=kitchenware$/),
      expect.objectContaining({ next: { revalidate: 300 } }),
    );
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("application/pdf");
    expect(response.headers.get("x-content-type-options")).toBe("nosniff");
    expect(response.headers.get("content-disposition")).toContain("toranj-plastic-catalog-kitchenware.pdf");
  });

  it("returns upstream error status with nosniff when backend fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 404 })));

    const response = await GET(new Request("https://toranjplastic.ir/api/products/catalog.pdf?category=unknown"));
    expect(response.status).toBe(404);
    expect(response.headers.get("x-content-type-options")).toBe("nosniff");
  });
});
