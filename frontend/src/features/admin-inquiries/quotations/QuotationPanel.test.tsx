// @vitest-environment jsdom
import { InternationalizationProvider } from "@astryxdesign/core/i18n";
import { render, screen, within } from "@testing-library/react";
import { axe } from "jest-axe";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { astryxPersianOverrides } from "@/design-system/astryx-i18n";

vi.mock("./actions", () => ({
  saveQuotationDraftAction: vi.fn(),
  reviseQuotationAction: vi.fn(),
  sendQuotationAction: vi.fn(),
}));

import { QuotationPanel } from "./QuotationPanel";
import type { Quotation } from "./types";

function PersianAstryx({ children }: { children: ReactNode }) {
  return (
    <InternationalizationProvider locale="fa-IR" dir="rtl" overrides={astryxPersianOverrides}>
      {children}
    </InternationalizationProvider>
  );
}

const renderPanel = (ui: ReactNode) => render(ui, { wrapper: PersianAstryx });

const baseQuotation = (over: Partial<Quotation> = {}): Quotation => ({
  id: "q-sent-1",
  inquiryId: "inq-1",
  quotationNumber: "TP-CMXUSM1FI001G0JV83ICTNHID",
  version: 2,
  editVersion: 1,
  status: "SENT",
  items: [
    {
      id: "qi-1",
      position: 0,
      description: "نظم‌دهنده یخچال ترنج",
      quantity: "500",
      unit: "عدد",
      unitPriceRials: "1020560",
      lineTotalRials: "510280000",
    },
  ],
  subtotalRials: "510280000",
  discountRials: "1000000",
  taxRials: "2500000",
  additionalCostRials: "500000",
  totalRials: "512280000",
  validUntil: "2027-01-31T20:29:59.000Z",
  deliveryTerms: "درب کارخانه کهریزک",
  paymentTerms: "پنجاه درصد پیش‌پرداخت",
  notes: "این پیشنهاد فقط برای تیراژ ۵۰۰ عدد معتبر است.",
  sentAt: "2026-12-01T09:00:00.000Z",
  respondedAt: null,
  rejectionReason: null,
  createdAt: "2026-12-01T08:00:00.000Z",
  updatedAt: "2026-12-01T09:00:00.000Z",
  ...over,
});

describe("QuotationPanel", () => {
  it("renders visible sent/answered versions with long LTR quotationNumber and expandable items/terms", async () => {
    const sent = baseQuotation();
    const rejected = baseQuotation({
      id: "q-rej-1",
      quotationNumber: "TP-OLD-0001",
      version: 1,
      status: "REJECTED",
      respondedAt: "2026-11-20T10:00:00.000Z",
      rejectionReason: "نیاز به اصلاح تیراژ",
    });

    const { container } = renderPanel(
      <QuotationPanel inquiryId="inq-1" inquiryVersion={3} quotations={[sent, rejected]} />,
    );

    const list = screen.getByRole("list", { name: "نسخه‌های ارسال‌شده" });
    const cards = Array.from(list.children) as HTMLElement[];
    expect(cards).toHaveLength(2);

    const longNum = within(cards[0]).getByText("TP-CMXUSM1FI001G0JV83ICTNHID");
    expect(longNum).toHaveAttribute("dir", "ltr");

    const sentDetails = cards[0].querySelector("details") as HTMLDetailsElement;
    expect(sentDetails).not.toBeNull();
    expect(sentDetails.open).toBe(true);
    expect(within(sentDetails).getByText("مشاهده اقلام و شرایط نسخه ارسال‌شده")).toBeInTheDocument();
    expect(within(sentDetails).getByText("نظم‌دهنده یخچال ترنج")).toBeInTheDocument();
    expect(within(sentDetails).getByText("500 عدد")).toBeInTheDocument();
    expect(within(sentDetails).getByText("۱٬۰۲۰٬۵۶۰ ریال")).toBeInTheDocument();
    expect(within(sentDetails).getAllByText("۵۱۰٬۲۸۰٬۰۰۰ ریال")).toHaveLength(2);
    expect(within(sentDetails).getByText("۱٬۰۰۰٬۰۰۰ ریال")).toBeInTheDocument();
    expect(within(sentDetails).getByText("۲٬۵۰۰٬۰۰۰ ریال")).toBeInTheDocument();
    expect(within(sentDetails).getByText("۵۰۰٬۰۰۰ ریال")).toBeInTheDocument();
    expect(within(sentDetails).getByText("۵۱۲٬۲۸۰٬۰۰۰ ریال")).toBeInTheDocument();
    expect(within(sentDetails).getByText("درب کارخانه کهریزک")).toBeInTheDocument();
    expect(within(sentDetails).getByText("پنجاه درصد پیش‌پرداخت")).toBeInTheDocument();
    expect(within(sentDetails).getByText("این پیشنهاد فقط برای تیراژ ۵۰۰ عدد معتبر است.")).toBeInTheDocument();

    const rejectedDetails = cards[1].querySelector("details") as HTMLDetailsElement;
    expect(rejectedDetails.open).toBe(false);
    expect(within(cards[1]).getByText(/نیاز به اصلاح تیراژ/)).toBeInTheDocument();

    expect(await axe(container)).toHaveNoViolations();
  });

  it("renders accepted cards cleanly with collapsed details and neutral empty state when no visible quotations exist", async () => {
    const accepted = baseQuotation({
      id: "q-acc-1",
      status: "ACCEPTED",
      respondedAt: "2026-12-05T11:00:00.000Z",
    });

    const { unmount } = renderPanel(
      <QuotationPanel inquiryId="inq-1" inquiryVersion={4} quotations={[accepted]} />,
    );
    expect(screen.getByText("پذیرفته‌شده توسط مشتری")).toBeInTheDocument();
    const details = document.querySelector("details") as HTMLDetailsElement;
    expect(details.open).toBe(false);
    unmount();

    renderPanel(<QuotationPanel inquiryId="inq-1" inquiryVersion={1} quotations={[]} />);
    expect(
      screen.getByText(/هنوز پیشنهاد قیمتی ارسال نشده است/),
    ).toBeInTheDocument();
  });
});
