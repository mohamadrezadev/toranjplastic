// @vitest-environment jsdom
import { InternationalizationProvider } from "@astryxdesign/core/i18n";
import { render, screen, within } from "@testing-library/react";
import { axe } from "jest-axe";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { astryxPersianOverrides } from "@/design-system/astryx-i18n";

const { requireInquiryAccountMock } = vi.hoisted(() => ({
  requireInquiryAccountMock: vi.fn(),
}));

vi.mock("./require-account", () => ({
  requireInquiryAccount: requireInquiryAccountMock,
}));
vi.mock("./actions", () => ({ createInquiryAction: vi.fn() }));
vi.mock("@/lib/public-content", () => ({
  listProducts: vi.fn(),
  listPublicCategories: vi.fn(),
  listServices: vi.fn(),
  listMaterials: vi.fn(),
  getProduct: vi.fn(),
  getService: vi.fn(),
  getMaterial: vi.fn(),
}));

import {
  getProduct,
  listMaterials,
  listProducts,
  listPublicCategories,
} from "@/lib/public-content";
import InquiryPage from "./page";
import InquiryTypePage from "./[type]/page";

function PersianAstryx({ children }: { children: ReactNode }) {
  return (
    <InternationalizationProvider locale="fa-IR" dir="rtl" overrides={astryxPersianOverrides}>
      {children}
    </InternationalizationProvider>
  );
}
const renderPage = (ui: ReactNode) => render(ui, { wrapper: PersianAstryx });
const notFoundDigest = "NEXT_HTTP_ERROR_FALLBACK;404";

beforeEach(() => {
  vi.clearAllMocks();
  requireInquiryAccountMock.mockResolvedValue({ id: "u1", role: "CUSTOMER" });
  vi.mocked(listPublicCategories).mockResolvedValue([
    { id: "cat-1", name: "سبد صنعتی", slug: "crates", description: null, image: null, displayOrder: 0, metaTitle: null, metaDescription: null },
  ] as never);
});

describe("inquiry type chooser", () => {
  it("lists the four inquiry types as named links under one heading", async () => {
    const { container } = renderPage(await InquiryPage());
    expect(requireInquiryAccountMock).toHaveBeenCalledWith("/inquiry");
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1, name: "چه نوع درخواستی دارید؟" })).toBeInTheDocument();
    const links = [
      ["استعلام محصول", "/inquiry/product"],
      ["خدمات تزریق پلاستیک", "/inquiry/injection"],
      ["تأمین مواد اولیه", "/inquiry/material"],
      ["تماس عمومی", "/inquiry/contact"],
    ] as const;
    for (const [name, href] of links) expect(screen.getByRole("link", { name })).toHaveAttribute("href", href);
    expect(screen.getAllByRole("link")).toHaveLength(4);
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(4);
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe("inquiry form page", () => {
  it("preserves exact slug/category return path and pre-selects product + category", async () => {
    vi.mocked(listProducts).mockResolvedValue({
      items: [{ id: "product-1", name: "سبد صنعتی", category: { id: "cat-1", name: "سبد صنعتی", slug: "crates" } }],
      pageInfo: { page: 1, pageSize: 12, total: 1, totalPages: 1 },
    } as never);
    vi.mocked(getProduct).mockResolvedValue({
      id: "product-1",
      name: "سبد صنعتی",
      category: { id: "cat-1", name: "سبد صنعتی", slug: "crates" },
    } as never);

    const { container } = renderPage(
      await InquiryTypePage({
        params: Promise.resolve({ type: "product" }),
        searchParams: Promise.resolve({ slug: "industrial-crate", category: "crates" }),
      }),
    );

    expect(requireInquiryAccountMock).toHaveBeenCalledWith(
      "/inquiry/product?slug=industrial-crate&category=crates",
    );
    expect(screen.getByRole("heading", { level: 1, name: "استعلام محصول" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "بازگشت به انتخاب نوع درخواست" })).toHaveAttribute("href", "/inquiry");
    const form = screen.getByRole("form", { name: "فرم استعلام محصول" });
    expect(within(form).getByRole("combobox", { name: "محصول" })).toHaveValue("product-1");
    expect(within(form).getByRole("combobox", { name: "دسته‌بندی محصول (اختیاری)" })).toHaveValue("cat-1");
    expect(await axe(container)).toHaveNoViolations();
  });

  it("pre-fills polymer family when opened from a family pillar page", async () => {
    vi.mocked(listMaterials).mockResolvedValue({
      items: [],
      pageInfo: { page: 1, pageSize: 12, total: 0, totalPages: 0 },
    } as never);

    renderPage(
      await InquiryTypePage({
        params: Promise.resolve({ type: "material" }),
        searchParams: Promise.resolve({ family: "polypropylene" }),
      }),
    );

    expect(requireInquiryAccountMock).toHaveBeenCalledWith("/inquiry/material?family=polypropylene");
    expect(screen.getByLabelText(/نام ماده یا نوع پلیمر/)).toHaveValue("پلی‌پروپیلن (PP)");
  });

  it("returns not-found for an unknown inquiry type", async () => {
    await expect(
      InquiryTypePage({ params: Promise.resolve({ type: "unknown" }), searchParams: Promise.resolve({}) }),
    ).rejects.toMatchObject({ digest: notFoundDigest });
  });
});
