import { describe, expect, it } from "vitest";
import { getRelatedMaterialsForArticle, listMappedArticleSlugs } from "./article-material-links";
import { MATERIAL_FAMILIES } from "./material-families";

const VALID_FAMILY_SLUGS = new Set(MATERIAL_FAMILIES.map((family) => family.slug));
const VALID_SUBGRADE_SLUGS = new Set(
  MATERIAL_FAMILIES.flatMap((family) => family.subgrades.map((subgrade) => subgrade.slug)),
);

const VALID_PRODUCT_SLUGS = new Set([
  "all-purpose-liquid-dispenser",
  "spice-dispenser",
  "refrigerator-organizer",
]);

const VALID_EXACT_ROUTES = new Set([
  "/injection-molding",
  "/materials",
  "/products",
  "/inquiry/injection",
  "/inquiry/material",
  "/inquiry/product",
  "/contact",
  "/terms",
  "/privacy",
]);

const FORBIDDEN_SHORTHAND_SLUGS = [
  "/materials/pa6",
  "/materials/pa66",
  "/materials/pa6-gf30",
  "/materials/pa66-gf30",
  "/materials/pom-h",
  "/materials/pom-c",
  "/materials/pp-general-purpose",
  "/materials/pp-gf30",
  "/materials/pp-talc",
];

const WAVE3_ISSUE21_SLUGS = [
  "injection-molding-per-shot-rate-calculation",
  "injection-mold-trial-and-customer-handover-guide",
  "heavy-plastic-injection-molding-300-to-450-ton",
  "south-tehran-kahrizak-contract-injection-logistics",
  "wholesale-plastic-kitchenware-factory-buying-guide",
] as const;

const WAVE3_PUBLISHED_SLUGS = [
  "injection-molding-per-shot-pricing-models",
  "injection-mold-testing-and-customer-delivery-guide",
  "heavy-plastic-injection-molding-300-450-ton",
  "contract-injection-molding-kahrizak-south-tehran",
  "wholesale-plastic-kitchenware-factory-guide",
] as const;

function isCanonicalTargetPath(path: string): boolean {
  if (VALID_EXACT_ROUTES.has(path)) {
    return true;
  }
  if (path.startsWith("/materials/family/")) {
    return VALID_FAMILY_SLUGS.has(path.slice("/materials/family/".length));
  }
  if (path.startsWith("/materials/")) {
    return VALID_SUBGRADE_SLUGS.has(path.slice("/materials/".length));
  }
  if (path.startsWith("/products/")) {
    return VALID_PRODUCT_SLUGS.has(path.slice("/products/".length));
  }
  return false;
}

describe("article-material-links canonical internal routes", () => {
  it("preserves all 21 existing entries and includes both Wave 3 draft and published Strapi slugs", () => {
    const slugs = listMappedArticleSlugs();
    expect(slugs).toHaveLength(31);
    for (const slug of [...WAVE3_ISSUE21_SLUGS, ...WAVE3_PUBLISHED_SLUGS]) {
      expect(slugs).toContain(slug);
    }
  });

  it("resolves every mapped slug to non-empty canonical routes with zero shorthand slugs", () => {
    const fallback = getRelatedMaterialsForArticle({ slug: "non-existent-article-slug" });

    for (const slug of listMappedArticleSlugs()) {
      const links = getRelatedMaterialsForArticle({ slug });
      expect(links.length).toBeGreaterThan(0);
      expect(links).not.toEqual(fallback);

      for (const link of links) {
        expect(link.label.trim().length).toBeGreaterThan(0);
        expect(FORBIDDEN_SHORTHAND_SLUGS).not.toContain(link.path);
        expect(isCanonicalTargetPath(link.path), `Invalid canonical route ${link.path} for ${slug}`).toBe(true);
      }
    }
  });

  it("maps Wave 3 injection-molding and wholesale kitchenware articles to their pillar and inquiry routes", () => {
    expect(
      getRelatedMaterialsForArticle({ slug: "injection-molding-per-shot-rate-calculation" }).map((l) => l.path),
    ).toEqual(expect.arrayContaining(["/injection-molding", "/inquiry/injection", "/materials", "/inquiry/material"]));

    expect(
      getRelatedMaterialsForArticle({ slug: "injection-mold-trial-and-customer-handover-guide" }).map((l) => l.path),
    ).toEqual(expect.arrayContaining(["/injection-molding", "/inquiry/injection", "/terms", "/contact"]));

    expect(
      getRelatedMaterialsForArticle({ slug: "heavy-plastic-injection-molding-300-to-450-ton" }).map((l) => l.path),
    ).toEqual(
      expect.arrayContaining([
        "/injection-molding",
        "/materials/family/polyamide",
        "/materials/family/polypropylene",
        "/materials/polypropylene-pp-talc",
        "/inquiry/injection",
      ]),
    );

    expect(
      getRelatedMaterialsForArticle({ slug: "south-tehran-kahrizak-contract-injection-logistics" }).map((l) => l.path),
    ).toEqual(expect.arrayContaining(["/injection-molding", "/contact", "/inquiry/injection", "/privacy"]));

    expect(
      getRelatedMaterialsForArticle({ slug: "wholesale-plastic-kitchenware-factory-buying-guide" }).map((l) => l.path),
    ).toEqual(
      expect.arrayContaining([
        "/products",
        "/products/all-purpose-liquid-dispenser",
        "/products/spice-dispenser",
        "/products/refrigerator-organizer",
        "/inquiry/product",
      ]),
    );
  });
});
