// @vitest-environment node
import { describe, expect, it } from "vitest";
import { articleInputFromForm } from "@/features/admin-content/article/form-mapping";
import { categoryInputFromForm } from "@/features/admin-content/category/form-mapping";
import { injectionServiceInputFromForm } from "@/features/admin-content/service/form-mapping";
import { managedPageInputFromForm } from "@/features/admin-content/managed-page/form-mapping";
import { materialInputFromForm } from "@/features/admin-content/material/form-mapping";
import { productInputFromForm } from "@/features/admin-content/product/form-mapping";

function form(entries: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(entries)) data.set(key, value);
  return data;
}

describe("categoryInputFromForm", () => {
  it("trims text fields and maps blank optional fields to null", () => {
    const input = categoryInputFromForm(form({ name: " دسته ", slug: "cat", description: "  " }));
    expect(input).toMatchObject({ name: "دسته", slug: "cat", description: null, image: null });
  });

  it("builds a single image only when at least one of url/alt is filled", () => {
    const input = categoryInputFromForm(form({ name: "دسته", slug: "cat", imageUrl: "/x.webp", imageAlt: "x" }));
    expect(input.image).toEqual({ url: "/x.webp", alt: "x" });
  });
});

describe("productInputFromForm", () => {
  it("drops blank image and specification rows instead of sending empty ones", () => {
    const input = productInputFromForm(form({
      name: "محصول", slug: "prod",
      image1Url: "/a.webp", image1Alt: "a",
      image2Url: "", image2Alt: "",
      spec1Label: "وزن", spec1Value: "۱ کیلوگرم",
      spec2Label: "", spec2Value: "",
    }));
    expect(input.images).toEqual([{ url: "/a.webp", alt: "a" }]);
    expect(input.specifications).toEqual([{ label: "وزن", value: "۱ کیلوگرم" }]);
  });

  it("maps an absent categoryId to null and an absent checkbox to false", () => {
    const input = productInputFromForm(form({ name: "محصول", slug: "prod" }));
    expect(input.categoryId).toBeNull();
    expect(input.featured).toBe(false);
  });

  it("maps a checked featured checkbox to true", () => {
    const input = productInputFromForm(form({ name: "محصول", slug: "prod", featured: "on" }));
    expect(input.featured).toBe(true);
  });

  it("maps managed gallery rows and optimistic version without forwarding the derived URL", () => {
    const input = productInputFromForm(form({
      name: "محصول", slug: "prod", expectedVersion: "3",
      image1MediaAssetId: "media-1", image1Url: "https://media.example/derived.webp", image1Alt: "تصویر",
    }));
    expect(input.images).toEqual([{ mediaAssetId: "media-1", alt: "تصویر" }]);
    expect(input.expectedVersion).toBe(3);
  });
});

describe("injectionServiceInputFromForm", () => {
  it("maps blank cta fields to null and drops empty image/specification rows", () => {
    const input = injectionServiceInputFromForm(form({ name: "خدمت", slug: "svc" }));
    expect(input.ctaLabel).toBeNull();
    expect(input.ctaHref).toBeNull();
    expect(input.images).toEqual([]);
    expect(input.specifications).toEqual([]);
  });

  it("keeps a filled cta label and href", () => {
    const input = injectionServiceInputFromForm(form({ name: "خدمت", slug: "svc", ctaLabel: "تماس", ctaHref: "/contact" }));
    expect(input).toMatchObject({ ctaLabel: "تماس", ctaHref: "/contact" });
  });

  it("maps managed mediaAssetId rows without forwarding derived url", () => {
    const input = injectionServiceInputFromForm(form({
      name: "خدمت", slug: "svc",
      image1MediaAssetId: "media-svc-1", image1Url: "", image1Alt: "تصویر خدمت",
    }));
    expect(input.images).toEqual([{ mediaAssetId: "media-svc-1", alt: "تصویر خدمت" }]);
  });
});

describe("materialInputFromForm", () => {
  it("maps an absent inquiryAvailable checkbox to false", () => {
    const input = materialInputFromForm(form({ name: "ماده", slug: "mat" }));
    expect(input.inquiryAvailable).toBe(false);
  });

  it("maps a checked inquiryAvailable checkbox to true and trims optional fields", () => {
    const input = materialInputFromForm(form({ name: "ماده", slug: "mat", inquiryAvailable: "on", family: " PP " }));
    expect(input.inquiryAvailable).toBe(true);
    expect(input.family).toBe("PP");
  });

  it("maps managed mediaAssetId rows for materials and managed pages", () => {
    const mat = materialInputFromForm(form({
      name: "ماده", slug: "mat",
      image1MediaAssetId: "media-mat-1", image1Url: "", image1Alt: "تصویر ماده",
    }));
    expect(mat.images).toEqual([{ mediaAssetId: "media-mat-1", alt: "تصویر ماده" }]);
    const page = managedPageInputFromForm(form({
      title: "صفحه", slug: "about", body: "متن",
      image1MediaAssetId: "media-page-1", image1Url: "", image1Alt: "تصویر صفحه",
    }));
    expect(page.images).toEqual([{ mediaAssetId: "media-page-1", alt: "تصویر صفحه" }]);
  });
});

describe("articleInputFromForm", () => {
  it("maps the body field through without trimming its internal content and builds a single featured image", () => {
    const input = articleInputFromForm(form({ title: "مقاله", slug: "art", body: "متن مقاله", featuredImageUrl: "/a.webp", featuredImageAlt: "a" }));
    expect(input).toMatchObject({ title: "مقاله", slug: "art", body: "متن مقاله" });
    expect(input.featuredImage).toEqual({ url: "/a.webp", alt: "a" });
  });

  it("maps no featured image fields to null", () => {
    const input = articleInputFromForm(form({ title: "مقاله", slug: "art", body: "متن" }));
    expect(input.featuredImage).toBeNull();
  });

  it("maps managed featured selection and optimistic version", () => {
    const input = articleInputFromForm(form({
      title: "مقاله", slug: "art", body: "متن", expectedVersion: "5",
      featuredImageMediaAssetId: "media-2", featuredImageUrl: "https://media.example/derived.webp", featuredImageAlt: "شاخص",
    }));
    expect(input.featuredImage).toEqual({ mediaAssetId: "media-2", alt: "شاخص" });
    expect(input.expectedVersion).toBe(5);
  });

  it("maps explicit featured-image clearing to null even when old values are posted", () => {
    const input = articleInputFromForm(form({
      title: "مقاله", slug: "art", body: "متن", expectedVersion: "5",
      featuredImageMediaAssetId: "media-2", featuredImageAlt: "شاخص", featuredImageClear: "on",
    }));
    expect(input.featuredImage).toBeNull();
    expect(input.expectedVersion).toBe(5);
  });
});

describe("managedPageInputFromForm", () => {
  it("drops blank image rows", () => {
    const input = managedPageInputFromForm(form({
      title: "صفحه", slug: "page", body: "متن",
      image1Url: "/a.webp", image1Alt: "a",
      image2Url: "", image2Alt: "",
    }));
    expect(input.images).toEqual([{ url: "/a.webp", alt: "a" }]);
  });
});
