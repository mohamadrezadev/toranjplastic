import { InternationalizationProvider } from "@astryxdesign/core/i18n";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { axe } from "jest-axe";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { astryxPersianOverrides } from "@/design-system/astryx-i18n";
import { PublicContentError, getMaterial, listMaterials, type PageResult, type PublicMaterial } from "@/lib/public-content";
import MaterialFamilyPage, { generateMetadata as generateFamilyMetadata } from "./family/[slug]/page";
import MaterialDetailPage, { generateMetadata } from "./[slug]/page";
import MaterialsPage, { generateMetadata as generateMaterialsMetadata } from "./page";

vi.mock("@/lib/public-content", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/public-content")>();
  return { ...actual, listMaterials: vi.fn(), getMaterial: vi.fn() };
});

function PersianAstryx({ children }: { children: ReactNode }) {
  return <InternationalizationProvider locale="fa-IR" dir="rtl" overrides={astryxPersianOverrides}>{children}</InternationalizationProvider>;
}

const renderPage = (ui: ReactNode) => render(ui, { wrapper: PersianAstryx });

const material: PublicMaterial = {
  id: "material-1",
  name: "پلی‌پروپیلن هموپلیمر",
  slug: "pp-homopolymer",
  family: "پلی‌پروپیلن",
  grade: "PP-H012",
  manufacturer: "تأمین‌کننده ثبت‌شده",
  summary: "خلاصه منتشرشده ماده",
  description: "توضیحات منتشرشده ماده.",
  images: [],
  specifications: [{ label: "شاخص جریان مذاب", value: "12 g/10min" }],
  inquiryAvailable: true,
  publishedAt: "2026-10-15T00:00:00.000Z",
  metaTitle: null,
  metaDescription: null,
};

const collection = (items: PublicMaterial[]): PageResult<PublicMaterial> => ({
  items,
  pageInfo: { page: 1, pageSize: 12, total: items.length, totalPages: items.length ? 1 : 0 },
});

const listPage = () => MaterialsPage({ searchParams: Promise.resolve({}) });
const detailPage = (slug: string) => MaterialDetailPage({ params: Promise.resolve({ slug }) });

beforeEach(() => {
  vi.mocked(listMaterials).mockReset();
  vi.mocked(getMaterial).mockReset();
});

describe("materials collection route", () => {
  it("opens with the structured landing hero and keeps LTR grade tags in the Astryx card grid", async () => {
    vi.mocked(listMaterials).mockResolvedValue(collection([material]));
    const { container } = renderPage(await listPage());

    expect(container.querySelectorAll("main")).toHaveLength(1);
    // OD-2: the same dual-action hero as /products, with no decorative stamp.
    const hero = screen.getByRole("heading", { level: 1, name: "تأمین مواد اولیه پلیمری و گرانول تزریقی" }).closest("section") as HTMLElement;
    expect(within(hero).getByRole("link", { name: "مشاهده مواد اولیه" })).toHaveAttribute("href", "#material-catalog");
    const inquiryLink = within(hero).getByRole("link", { name: "ثبت استعلام مواد اولیه" });
    expect(inquiryLink).toHaveAttribute("href", "/inquiry/material");
    expect(inquiryLink).toHaveAttribute("rel", "nofollow");
    expect(within(hero).getByRole("img", { name: "معرفی تأمین مواد اولیه ترنج پلاستیک" })).toHaveAttribute("width", "1122");
    expect(hero.textContent).not.toContain("PRODUCT CATALOG");
    expect(container.querySelector("#material-catalog")).not.toBeNull();
    expect(screen.getByRole("navigation", { name: "فیلتر خانواده پلیمری" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "خانواده‌های پلیمری" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1, name: "تأمین مواد اولیه پلیمری و گرانول تزریقی" })).toBeInTheDocument();
    expect(container.querySelector('[data-layout="single"]')).not.toBeNull();
    const card = screen.getByRole("article");
    expect(within(card).getByRole("link", { name: /مشاهده جزئیات/ })).toHaveAttribute("href", "/materials/pp-homopolymer");
    expect(within(card).getByText("پلی‌پروپیلن")).toBeInTheDocument();
    expect(within(card).getByText("PP-H012")).toHaveAttribute("dir", "ltr");

    const meta = await generateMaterialsMetadata({ searchParams: Promise.resolve({}) });
    expect(meta.title).toBe("تأمین مواد اولیه پلیمری و گرانول تزریقی");
    expect(meta.description).toContain("گرانول تزریقی");
    const scripts = Array.from(container.querySelectorAll('script[type="application/ld+json"]')).map((node) =>
      JSON.parse(node.textContent ?? "{}") as { "@type"?: string; mainEntity?: unknown[]; itemListElement?: unknown[] },
    );
    expect(scripts.find((s) => s["@type"] === "BreadcrumbList")?.itemListElement).toHaveLength(2);
    expect(scripts.find((s) => s["@type"] === "FAQPage")?.mainEntity?.length).toBeGreaterThan(0);
    expect(await axe(container)).toHaveNoViolations();
  });

  it("emits PII-free Umami events safely on the primary material inquiry CTA", async () => {
    vi.mocked(listMaterials).mockResolvedValue(collection([material]));
    const track = vi.fn();
    window.umami = { track };
    renderPage(await listPage());
    fireEvent.click(screen.getByRole("link", { name: "ثبت استعلام مواد اولیه" }));
    expect(track).toHaveBeenCalledWith("catalog_cta_inquiry_click", {
      page: "materials",
      placement: "hero",
    });
    delete window.umami;
  });

  it("shows the honest empty state without sample materials", async () => {
    vi.mocked(listMaterials).mockResolvedValue(collection([]));
    const { container } = renderPage(await listPage());

    expect(screen.getByRole("heading", { level: 2, name: "خانواده‌های پلیمری" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1, name: "تأمین مواد اولیه پلیمری و گرانول تزریقی" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "ماده منتشرشده‌ای وجود ندارد" })).toBeInTheDocument();
    expect(screen.queryByRole("article")).not.toBeInTheDocument();
    expect(screen.queryByRole("navigation", { name: "صفحه‌بندی" })).not.toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it("does not present an unavailable API as an empty catalog", async () => {
    vi.mocked(listMaterials).mockRejectedValue(new PublicContentError("upstream", 503));
    await expect(listPage()).rejects.toBeInstanceOf(PublicContentError);
  });

  it("preserves full-catalog filter counts on page=2 when page 1 succeeds and falls back cleanly if page 1 fails", async () => {
    const page1Items = Array.from({ length: 12 }, (_, idx) => ({
      ...material,
      family: "پلی‌پروپیلن (PP)",
      id: `m-${idx + 1}`,
      slug: `m-${idx + 1}`,
      name: `ماده ${idx + 1}`,
    }));
    const page2Items = [
      { ...material, family: "پلی‌پروپیلن (PP)", id: "m-13", slug: "m-13", name: "ماده ۱۳" },
      { ...material, family: "پلی‌پروپیلن (PP)", id: "m-14", slug: "m-14", name: "ماده ۱۴" },
    ];
    vi.mocked(listMaterials).mockImplementation(async (page = 1) => {
      if (page === 1) {
        return { items: page1Items, pageInfo: { page: 1, pageSize: 12, total: 14, totalPages: 2 } };
      }
      return { items: page2Items, pageInfo: { page: 2, pageSize: 12, total: 14, totalPages: 2 } };
    });

    const { unmount } = renderPage(await MaterialsPage({ searchParams: Promise.resolve({ page: "2" }) }));
    expect(screen.getByRole("link", { name: "همه خانواده‌ها (۱۴)" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /پلی‌پروپیلن \(PP\).*۱۴/ })).toBeInTheDocument();
    unmount();

    // Graceful fallback when page 1 returns upstream 503 (e.g. mock-content-server fixture)
    vi.mocked(listMaterials).mockImplementation(async (page = 1) => {
      if (page === 1) {
        throw new PublicContentError("upstream", 503);
      }
      return { items: page2Items, pageInfo: { page: 2, pageSize: 12, total: 14, totalPages: 2 } };
    });
    renderPage(await MaterialsPage({ searchParams: Promise.resolve({ page: "2" }) }));
    expect(screen.getByRole("link", { name: "همه خانواده‌ها (۲)" })).toBeInTheDocument();
  });

  it("keeps the family filter bar and renders a recovery link back to /materials on out-of-range pages", async () => {
    vi.mocked(listMaterials).mockImplementation(async (page = 1) => {
      if (page === 1) {
        throw new PublicContentError("upstream", 503);
      }
      return { items: [], pageInfo: { page: 99, pageSize: 6, total: 17, totalPages: 3 } };
    });

    renderPage(await MaterialsPage({ searchParams: Promise.resolve({ page: "99" }) }));
    expect(screen.getByRole("navigation", { name: "فیلتر خانواده پلیمری" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "در این صفحه ماده‌ای یافت نشد" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "بازگشت به صفحه اول مواد اولیه" })).toHaveAttribute("href", "/materials");
  });
});

describe("material detail route", () => {
  it("offers the hero action only for open materials and always shows the inquiry card", async () => {
    vi.mocked(getMaterial).mockResolvedValue(material);
    const { container, unmount } = renderPage(await detailPage("pp-homopolymer"));

    const record = container.querySelector("article") as HTMLElement;
    expect(within(record).getByRole("heading", { level: 1, name: "پلی‌پروپیلن هموپلیمر" })).toBeInTheDocument();
    expect(within(record).getByText("PP-H012")).toHaveAttribute("dir", "ltr");
    expect(within(record).getByText("تأمین‌کننده ثبت‌شده")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "ثبت استعلام ماده" })).toHaveAttribute("href", "/inquiry/material?slug=pp-homopolymer");
    expect(screen.getByRole("link", { name: "ثبت استعلام مستقیم این ماده" })).toHaveAttribute("href", "/inquiry/material?slug=pp-homopolymer");
    expect(screen.getByText("12 g/10min")).toHaveAttribute("dir", "ltr");
    const breadcrumb = screen.getByRole("navigation", { name: "مسیر صفحه" });
    expect(within(breadcrumb).getByRole("link", { name: "مواد اولیه" })).toHaveAttribute("href", "/materials");
    expect(within(breadcrumb).getByText("پلی‌پروپیلن هموپلیمر")).toHaveAttribute("aria-current", "page");
    const detailScripts = Array.from(container.querySelectorAll('script[type="application/ld+json"]')).map((node) =>
      JSON.parse(node.textContent ?? "{}") as { "@type"?: string; itemListElement?: unknown[] },
    );
    expect(detailScripts.find((s) => s["@type"] === "BreadcrumbList")?.itemListElement).toHaveLength(3);
    expect(await axe(container)).toHaveNoViolations();
    unmount();

    vi.mocked(getMaterial).mockResolvedValue({ ...material, inquiryAvailable: false, family: null, grade: null, manufacturer: null });
    const { container: closed } = renderPage(await detailPage("pp-homopolymer"));
    expect(screen.queryByRole("link", { name: "ثبت استعلام ماده" })).not.toBeInTheDocument();
    expect(screen.queryByText("PP-H012")).not.toBeInTheDocument();
    // OD-1 option B: the card is shown for every material (as before the
    // migration); only the hero action follows the editor's switch.
    expect(screen.getByRole("link", { name: "ثبت استعلام مستقیم این ماده" })).toHaveAttribute("href", "/inquiry/material?slug=pp-homopolymer");
    expect(screen.getByRole("region", { name: "نیاز به تأمین تناژ یا فرمولاسیون این گرید دارید؟" })).toBeInTheDocument();
    expect(closed.querySelectorAll('a[href^="/inquiry"]')).toHaveLength(1);
    // The approved record itself stays.
    expect(screen.getByRole("heading", { level: 1, name: "پلی‌پروپیلن هموپلیمر" })).toBeInTheDocument();
    expect(screen.getByText("12 g/10min")).toHaveAttribute("dir", "ltr");
  });

  it("returns the shared not-found experience and noindex metadata for hidden records", async () => {
    vi.mocked(getMaterial).mockRejectedValue(new PublicContentError("not_found", 404));
    await expect(detailPage("archived-grade")).rejects.toThrow();
    expect(await generateMetadata({ params: Promise.resolve({ slug: "archived-grade" }) })).toEqual({ title: "ماده پیدا نشد", robots: { index: false, follow: false } });
  });

  it("derives canonical metadata from the material record", async () => {
    vi.mocked(getMaterial).mockResolvedValue(material);
    const metadata = await generateMetadata({ params: Promise.resolve({ slug: "pp-homopolymer" }) });
    expect(metadata.alternates?.canonical).toBe("/materials/pp-homopolymer");
    expect(metadata.description).toBe("خلاصه منتشرشده ماده");
  });

  it("emits ItemPage JSON-LD without Product snippet errors, offers, price, or availability on material detail", async () => {
    vi.mocked(getMaterial).mockResolvedValue(material);
    const { container } = renderPage(await MaterialDetailPage({ params: Promise.resolve({ slug: "pp-homopolymer" }) }));
    const scripts = Array.from(container.querySelectorAll('script[type="application/ld+json"]')).map((node) =>
      JSON.parse(node.textContent ?? "{}") as Record<string, unknown>,
    );
    expect(scripts.find((s) => s["@type"] === "Product")).toBeUndefined();
    const itemPage = scripts.find((s) => s["@type"] === "ItemPage");
    expect(itemPage).toBeDefined();
    expect(itemPage?.name).toBe("پلی‌پروپیلن هموپلیمر");
    expect((itemPage?.mainEntity as Record<string, unknown> | undefined)?.["@type"]).toBe("Thing");
    expect(itemPage?.offers).toBeUndefined();
    expect(itemPage?.price).toBeUndefined();
    expect(itemPage?.availability).toBeUndefined();
  });
});

describe("material family pillar route", () => {
  it("renders a valid polymer family page with subgrades, FAQPage JSON-LD, and canonical metadata", async () => {
    vi.mocked(listMaterials).mockResolvedValue(collection([material]));
    const { container } = renderPage(await MaterialFamilyPage({ params: Promise.resolve({ slug: "polypropylene" }) }));

    expect(screen.getByRole("heading", { level: 1, name: "مواد اولیه پلی‌پروپیلن (PP)" })).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "پلی‌پروپیلن همه‌منظوره (PP General Purpose)" }),
    ).toHaveAttribute(
      "href",
      "/materials/polypropylene-pp-general-purpose",
    );
    expect(screen.getByRole("heading", { level: 2, name: "سؤالات متداول" })).toBeInTheDocument();
    const familyScripts = Array.from(container.querySelectorAll('script[type="application/ld+json"]')).map((node) =>
      JSON.parse(node.textContent ?? "{}") as { "@type"?: string; itemListElement?: unknown[] },
    );
    expect(familyScripts.find((s) => s["@type"] === "BreadcrumbList")?.itemListElement).toHaveLength(3);
    expect(familyScripts.find((s) => s["@type"] === "FAQPage")).toBeDefined();

    const meta = await generateFamilyMetadata({ params: Promise.resolve({ slug: "polypropylene" }) });
    expect(meta.alternates?.canonical).toBe("/materials/family/polypropylene");
    expect(await axe(container)).toHaveNoViolations();
  });

  it("emits commercial B2B metadata on /materials hub without ecommerce promises", async () => {
    const meta = await generateMaterialsMetadata({ searchParams: Promise.resolve({}) });
    expect(String(meta.title)).toContain("تأمین مواد اولیه پلیمری");
    expect(meta.description).toContain("پیش‌فاکتور رسمی");
    expect(meta.description).toContain("PA6/PA66-GF30");
    expect(meta.description).not.toContain("تضمین موجودی");
    expect(meta.alternates?.canonical).toBe("/materials");
  });
});
