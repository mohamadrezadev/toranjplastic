import { describe, expect, it } from "vitest";
import { aboutPageJsonLd, articleJsonLd, breadcrumbJsonLd, contactPageJsonLd, faqPageJsonLd, organizationJsonLd, serializeJsonLd } from "./jsonld";
import type { PublicManagedPage } from "./public-content";
import type { StrapiArticle } from "./strapi";

describe("JSON-LD institutional and organization schemas", () => {
  const samplePage: PublicManagedPage = {
    id: "p1",
    title: "درباره صنایع پلاستیک ترنج",
    slug: "about",
    summary: "تولیدکننده قطعات پلاستیکی صنعتی",
    body: "متن کامل درباره ما",
    images: [],
    publishedAt: "2026-10-15T00:00:00.000Z",
    metaTitle: "درباره ما",
    metaDescription: "توضیحات متای درباره ما",
  };

  it("builds a valid Schema.org Organization", () => {
    const org = organizationJsonLd();
    expect(org["@context"]).toBe("https://schema.org");
    expect(org["@type"]).toBe("Organization");
    expect(org.name).toBe("ترنج پلاستیک");
    expect(org.email).toBe("info@toranjplastic.com");
    expect("sameAs" in org).toBe(false);
    expect(org.address.addressLocality).toBe("کهریزک");
    expect(org.contactPoint).toHaveLength(3);
    expect(org.contactPoint[0].telephone).toBe("+98-9132075925");
    expect(org.contactPoint[1].telephone).toBe("+98-9122009515");
    expect(org.contactPoint[2].telephone).toBe("+98-9104500086");
  });

  it("builds Article and BreadcrumbList schemas with dateModified and technical team author", () => {
    const sampleArticle: StrapiArticle = {
      id: "art-1",
      title: "انتخاب پلی‌پروپیلن",
      slug: "pp-selection",
      summary: "خلاصه مقاله",
      body: "متن مقاله",
      featuredImage: null,
      category: null,
      tags: [],
      metaTitle: null,
      metaDescription: null,
      canonicalUrl: null,
      publishedAt: "2026-11-01T10:00:00.000Z",
      updatedAt: "2026-11-15T12:00:00.000Z",
    };

    const articleSchema = articleJsonLd(sampleArticle);
    expect(articleSchema["@type"]).toBe("Article");
    expect(articleSchema.datePublished).toBe("2026-11-01T10:00:00.000Z");
    expect(articleSchema.dateModified).toBe("2026-11-15T12:00:00.000Z");
    expect(articleSchema.mainEntityOfPage["@id"]).toContain("/articles/pp-selection");
    expect(articleSchema.author.name).toBe("تیم فنی ترنج پلاستیک");

    const crumbs = breadcrumbJsonLd([
      { name: "خانه", path: "/" },
      { name: "مقالات", path: "/articles" },
      { name: "انتخاب پلی‌پروپیلن", path: "/articles/pp-selection" },
    ]);
    expect(crumbs["@type"]).toBe("BreadcrumbList");
    expect(crumbs.itemListElement).toHaveLength(3);
    expect(crumbs.itemListElement[2].position).toBe(3);

    const faqSchema = faqPageJsonLd([
      { question: "دمای تزریق PP چقدر است؟", answer: "تابع گرید و برگه فنی ماده است." },
    ]);
    expect(faqSchema["@type"]).toBe("FAQPage");
    expect(faqSchema.mainEntity).toHaveLength(1);
    expect(faqSchema.mainEntity[0]["@type"]).toBe("Question");
  });

  it("builds an AboutPage schema with organization entity", () => {
    const about = aboutPageJsonLd(samplePage);
    expect(about["@type"]).toBe("AboutPage");
    expect(about.name).toBe(samplePage.title);
    expect(about.url).toContain("/about");
    expect(about.mainEntity["@type"]).toBe("Organization");
  });

  it("builds a ContactPage schema with operating hours and contact points", () => {
    const contact = contactPageJsonLd({
      ...samplePage,
      title: "تماس با ترنج پلاستیک",
      slug: "contact",
    });
    expect(contact["@type"]).toBe("ContactPage");
    expect(contact.url).toContain("/contact");
    expect(contact.mainEntity.openingHoursSpecification).toHaveLength(2);
  });

  it("safely serializes JSON-LD avoiding script injection", () => {
    const json = serializeJsonLd({ test: "</script><script>alert(1)</script>" });
    expect(json).not.toContain("</script>");
    expect(json).toContain("\\u003c/script>");
  });
});
