import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/public-content", () => ({
  listProducts: vi.fn(),
  listServices: vi.fn(),
  listMaterials: vi.fn(),
}));

vi.mock("@/lib/strapi", () => ({
  getAllStrapiArticlesForSitemap: vi.fn(),
  getAllStrapiCategoriesForSitemap: vi.fn(),
}));

import { listMaterials, listProducts, listServices } from "@/lib/public-content";
import { getAllStrapiArticlesForSitemap, getAllStrapiCategoriesForSitemap } from "@/lib/strapi";
import { GET } from "./route";

describe("GET /llms-full.txt", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("returns markdown with published products, materials, services, and articles", async () => {
    vi.mocked(listProducts).mockResolvedValue({
      items: [
        {
          id: "p1",
          name: "نظم‌دهنده یخچال",
          slug: "refrigerator-organizer",
          summary: "تولید عمده مستقیم از کارخانه",
          description: null,
          category: null,
          images: [],
          specifications: [],
          featured: true,
          metaTitle: null,
          metaDescription: null,
          publishedAt: "2026-10-15T00:00:00.000Z",
        },
      ],
      pageInfo: { page: 1, pageSize: 12, total: 1, totalPages: 1 },
    });
    vi.mocked(listServices).mockResolvedValue({
      items: [],
      pageInfo: { page: 1, pageSize: 12, total: 0, totalPages: 0 },
    });
    vi.mocked(listMaterials).mockResolvedValue({
      items: [],
      pageInfo: { page: 1, pageSize: 12, total: 0, totalPages: 0 },
    });
    vi.mocked(getAllStrapiArticlesForSitemap).mockResolvedValue([
      { slug: "hdpe-injection-blow-molding-grades-guide", updatedAt: "2026-12-30T10:00:00.000Z" },
    ]);
    vi.mocked(getAllStrapiCategoriesForSitemap).mockResolvedValue([
      { slug: "polymer-materials", updatedAt: "2026-12-30T10:00:00.000Z" },
    ]);

    const response = await GET();
    const body = await response.text();

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("text/markdown; charset=utf-8");
    expect(response.headers.get("x-content-type-options")).toBe("nosniff");
    expect(body).toContain("/api/products/catalog.pdf");
    expect(body).toContain("/products/refrigerator-organizer");
    expect(body).toContain("/articles/hdpe-injection-blow-molding-grades-guide");
    expect(body).toContain("/materials/family/polyamide");
  });

  it("degrades gracefully when upstream APIs fail", async () => {
    vi.mocked(listProducts).mockRejectedValue(new Error("down"));
    vi.mocked(listServices).mockRejectedValue(new Error("down"));
    vi.mocked(listMaterials).mockRejectedValue(new Error("down"));
    vi.mocked(getAllStrapiArticlesForSitemap).mockRejectedValue(new Error("down"));
    vi.mocked(getAllStrapiCategoriesForSitemap).mockRejectedValue(new Error("down"));

    const response = await GET();
    const body = await response.text();

    expect(response.status).toBe(200);
    expect(body).toContain("Toranj Plastic");
    expect(body).toContain("/materials/family/polypropylene");
  });
});
