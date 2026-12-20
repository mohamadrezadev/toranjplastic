// @vitest-environment jsdom
import { InternationalizationProvider } from "@astryxdesign/core/i18n";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { astryxPersianOverrides } from "@/design-system/astryx-i18n";

const { createInquiryActionMock } = vi.hoisted(() => ({
  createInquiryActionMock: vi.fn(),
}));

vi.mock("./actions", () => ({ createInquiryAction: createInquiryActionMock }));

import { InquiryForm } from "./InquiryForm";

function PersianAstryx({ children }: { children: ReactNode }) {
  return (
    <InternationalizationProvider locale="fa-IR" dir="rtl" overrides={astryxPersianOverrides}>
      {children}
    </InternationalizationProvider>
  );
}

const renderForm = (ui: ReactNode) => render(ui, { wrapper: PersianAstryx });

describe("InquiryForm (categorized single-page smart forms)", () => {
  it("renders product category filter, pre-selects product, collapses optional delivery fields, and passes axe", async () => {
    const user = userEvent.setup();
    const { container } = renderForm(
      <InquiryForm
        kind="product"
        categories={[
          { id: "cat-1", name: "سبد صنعتی", slug: "crates" },
          { id: "cat-2", name: "قطعات فنی", slug: "parts" },
        ]}
        options={[
          { id: "p-1", name: "سبد ۶۰ لیتری", categoryId: "cat-1" },
          { id: "p-2", name: "درپوش فنی", categoryId: "cat-2" },
        ]}
        selectedId="p-1"
        selectedCategoryId="cat-1"
        contextLabel="سبد صنعتی — سبد ۶۰ لیتری"
      />,
    );

    expect(screen.getByRole("form", { name: "فرم استعلام محصول" })).toBeInTheDocument();
    expect(screen.getByText("انتخاب فعلی: سبد صنعتی — سبد ۶۰ لیتری")).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "دسته‌بندی محصول (اختیاری)" })).toHaveValue("cat-1");
    const productSelect = screen.getByRole("combobox", { name: "محصول" });
    expect(productSelect).toHaveValue("p-1");
    expect(within(productSelect).getAllByRole("option")).toHaveLength(2); // blank + cat-1 product

    // Honeypot and idempotencyKey are present cleanly.
    expect(container.querySelector('input[type="hidden"][name="idempotencyKey"]')?.getAttribute("value")).toBeTruthy();
    expect(container.querySelector('input[name="website"]')).toHaveAttribute("tabindex", "-1");

    // Collapsible optional details starts closed and opens on click.
    const details = container.querySelector("details") as HTMLDetailsElement;
    expect(details.open).toBe(false);
    await user.click(screen.getByText("اطلاعات تکمیلی (اختیاری)"));
    expect(details.open).toBe(true);
    expect(screen.getByLabelText("شهر یا محل تحویل")).toBeVisible();
    expect(await axe(container)).toHaveNoViolations();
  });

  it("provides plain-language moldStatus options including 'اطلاع ندارم' for injection inquiries", async () => {
    const { container } = renderForm(
      <InquiryForm kind="injection" options={[{ id: "srv-1", name: "تزریق سنگین" }]} />,
    );

    const moldSelect = screen.getByLabelText("وضعیت قالب");
    const optionTexts = within(moldSelect)
      .getAllByRole("option")
      .map((item) => item.textContent);
    expect(optionTexts[0]).toContain("اطلاع ندارم");
    expect(optionTexts).toContain("قالب آماده دارم");
    expect(screen.getByLabelText(/شرح قطعه/)).toBeRequired();
    expect(screen.getByRole("button", { name: "ثبت درخواست" })).toBeEnabled();
    expect(await axe(container)).toHaveNoViolations();
  });

  it("pre-fills polymerName from family and keeps all entered values when duplicate error returns", async () => {
    const user = userEvent.setup();
    createInquiryActionMock.mockResolvedValueOnce({
      error: "درخواست مشابهی دقایقی پیش برای شما ثبت شده است.",
      existingInquiryId: "inq-dup-1",
      trackingCode: "TRJ-DUP123",
    });

    renderForm(
      <InquiryForm
        kind="material"
        options={[{ id: "mat-1", name: "پلی‌آمید ۶ (PA6)" }]}
        initialPolymerName="پلی‌آمید (PA)"
        contextLabel="پلی‌آمید (PA)"
      />,
    );

    expect(screen.getByLabelText(/نام ماده یا نوع پلیمر/)).toHaveValue("پلی‌آمید (PA)");
    await user.selectOptions(screen.getByLabelText(/نوع درخواست/), "PRICE_QUOTE");
    await user.type(screen.getByLabelText(/مقدار تقریبی/), "500 کیلو");
    await user.click(screen.getByRole("button", { name: "ثبت درخواست" }));

    const alert = await screen.findByRole("alert", { name: "خطا" });
    expect(alert).toHaveTextContent("درخواست مشابهی دقایقی پیش");
    expect(screen.getByRole("link", { name: /مشاهده درخواست ثبت‌شده/ })).toHaveAttribute(
      "href",
      "/account/inquiries/inq-dup-1",
    );
    expect(screen.getByLabelText(/مقدار تقریبی/)).toHaveValue("500 کیلو");
    expect(screen.getByLabelText(/نوع درخواست/)).toHaveValue("PRICE_QUOTE");
  });

  it("keeps the contact form concise on a single page without collapsible extras", async () => {
    const { container } = renderForm(<InquiryForm kind="contact" />);
    expect(screen.getByLabelText(/متن درخواست/)).toBeRequired();
    expect(container.querySelector("details")).toBeNull();
    expect(screen.getByRole("button", { name: "ثبت درخواست" })).toBeEnabled();
    expect(await axe(container)).toHaveNoViolations();
  });

  it("shows neutral guidance without fallback when a product category has zero published products", async () => {
    const user = userEvent.setup();
    renderForm(
      <InquiryForm
        kind="product"
        categories={[
          { id: "cat-1", name: "سبد صنعتی", slug: "crates" },
          { id: "cat-empty", name: "دسته خالی", slug: "empty-cat" },
        ]}
        options={[
          { id: "p-1", name: "سبد ۶۰ لیتری", categoryId: "cat-1" },
        ]}
        selectedId="p-1"
        selectedCategoryId="cat-1"
      />,
    );

    const categorySelect = screen.getByRole("combobox", { name: "دسته‌بندی محصول (اختیاری)" });
    await user.selectOptions(categorySelect, "cat-empty");

    const productSelect = screen.getByRole("combobox", { name: "محصول" });
    expect(productSelect).toBeDisabled();
    expect(productSelect).toHaveValue("");
    expect(within(productSelect).getAllByRole("option")).toHaveLength(1);
    expect(within(productSelect).getByRole("option")).toHaveTextContent("— محصولی منتشر نشده —");
    expect(screen.queryByRole("option", { name: "سبد ۶۰ لیتری" })).not.toBeInTheDocument();
    expect(
      screen.getByText(/در این دسته‌بندی هنوز محصول منتشرشده‌ای وجود ندارد/),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "ثبت درخواست" })).toBeDisabled();
  });

  it("previews attachment filename and size and clears the file input on × click", async () => {
    const user = userEvent.setup();
    const { container } = renderForm(
      <InquiryForm kind="injection" options={[{ id: "srv-1", name: "تزریق سنگین" }]} />,
    );

    const fileInput = container.querySelector('input[type="file"][name="attachment"]') as HTMLInputElement;
    expect(fileInput).not.toBeNull();
    const sampleFile = new File(["pdf-bytes".repeat(500)], "mold-sample.pdf", { type: "application/pdf" });
    await user.upload(fileInput, sampleFile);

    expect(screen.getByText("mold-sample.pdf")).toBeInTheDocument();
    expect(screen.getByText(/KB\)/)).toBeInTheDocument();
    expect(fileInput.files).toHaveLength(1);

    const removeBtn = screen.getByRole("button", { name: "حذف فایل پیوست" });
    await user.click(removeBtn);

    expect(screen.queryByText("mold-sample.pdf")).not.toBeInTheDocument();
    expect(fileInput.value).toBe("");
    expect(fileInput.files).toHaveLength(0);
  });
});
