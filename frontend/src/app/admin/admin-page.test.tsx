// @vitest-environment jsdom
import { InternationalizationProvider } from "@astryxdesign/core/i18n";
import { render, screen, within } from "@testing-library/react";
import { axe } from "jest-axe";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { astryxPersianOverrides } from "@/design-system/astryx-i18n";

const { redirectMock, getAdminAccessMock, getAdminInquirySummaryMock } = vi.hoisted(() => ({
  redirectMock: vi.fn((destination: string) => {
    throw new Error(`REDIRECT:${destination}`);
  }),
  getAdminAccessMock: vi.fn(),
  getAdminInquirySummaryMock: vi.fn(),
}));

vi.mock("next/navigation", () => ({ redirect: redirectMock }));
vi.mock("@/lib/auth", async () => {
  const actual = await vi.importActual<typeof import("@/lib/auth")>("@/lib/auth");
  return { ...actual, getAdminAccess: getAdminAccessMock };
});
vi.mock("@/features/admin-inquiries/api", () => ({
  getAdminInquirySummary: getAdminInquirySummaryMock,
}));

import { isAdminInquirySummary } from "@/features/admin-inquiries/contracts";
import AdminPage from "./page";

function PersianAstryx({ children }: { children: ReactNode }) {
  return (
    <InternationalizationProvider locale="fa-IR" dir="rtl" overrides={astryxPersianOverrides}>
      {children}
    </InternationalizationProvider>
  );
}

const renderPage = (ui: ReactNode) => render(ui, { wrapper: PersianAstryx });

describe("admin dashboard page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders real inquiry summary counters on کارتابل استعلام‌ها for ADMIN", async () => {
    getAdminAccessMock.mockResolvedValue({
      status: 200,
      account: {
        id: "admin-1",
        mobile: "+989123456789",
        displayName: "مدیر",
        email: null,
        companyName: null,
        role: "ADMIN",
        status: "ACTIVE",
        createdAt: "2026-10-10T08:00:00.000Z",
        lastLoginAt: null,
        capabilities: [
          "MANAGEMENT_ACCESS",
          "INQUIRY_OPERATIONS",
          "CONTENT_MANAGEMENT",
          "STAFF_MANAGEMENT",
        ],
      },
    });
    getAdminInquirySummaryMock.mockResolvedValue({
      total: 7,
      unassigned: 4,
      submitted: 3,
      underReview: 1,
    });

    const { container } = renderPage(await AdminPage());
    const inboxCard = screen.getByRole("link", { name: /کارتابل استعلام‌ها/ });
    expect(inboxCard).toHaveAttribute("href", "/admin/inquiries");
    expect(within(inboxCard).getByText("۷ کل درخواست")).toBeInTheDocument();
    expect(within(inboxCard).getByText("۴ بدون مسئول")).toBeInTheDocument();
    expect(within(inboxCard).getByText("۳ ثبت‌شده")).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it("omits inquiry summary counters cleanly when summary fails without fabricating defaults", async () => {
    getAdminAccessMock.mockResolvedValue({
      status: 200,
      account: {
        id: "sales-1",
        mobile: "+989122222222",
        displayName: "فروش",
        email: null,
        companyName: null,
        role: "SALES",
        status: "ACTIVE",
        createdAt: "2026-10-10T08:00:00.000Z",
        lastLoginAt: null,
        capabilities: ["MANAGEMENT_ACCESS", "INQUIRY_OPERATIONS"],
      },
    });
    getAdminInquirySummaryMock.mockRejectedValue(new Error("503"));

    const { container } = renderPage(await AdminPage());
    const inboxCard = screen.getByRole("link", { name: /کارتابل استعلام‌ها/ });
    expect(within(inboxCard).queryByLabelText("خلاصه استعلام‌ها")).not.toBeInTheDocument();
    expect(within(inboxCard).queryByText(/کل درخواست/)).not.toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it("rejects negative, NaN, and Infinity summary payloads via isAdminInquirySummary and omits badges on /admin", async () => {
    const invalidPayloads = [
      { total: -1, unassigned: 0, submitted: 0, underReview: 0 },
      { total: 4, unassigned: Number.NaN, submitted: 1, underReview: 0 },
      { total: 4, unassigned: 0, submitted: Number.POSITIVE_INFINITY, underReview: 0 },
    ];
    for (const payload of invalidPayloads) {
      expect(isAdminInquirySummary(payload)).toBe(false);
    }
    expect(isAdminInquirySummary({ total: 7, unassigned: 4, submitted: 3, underReview: 1 })).toBe(true);

    getAdminAccessMock.mockResolvedValue({
      status: 200,
      account: {
        id: "admin-1",
        mobile: "+989123456789",
        displayName: "مدیر",
        email: null,
        companyName: null,
        role: "ADMIN",
        status: "ACTIVE",
        createdAt: "2026-10-10T08:00:00.000Z",
        lastLoginAt: null,
        capabilities: ["MANAGEMENT_ACCESS", "INQUIRY_OPERATIONS"],
      },
    });
    getAdminInquirySummaryMock.mockImplementation(async () => {
      const candidate: unknown = invalidPayloads[0];
      if (!isAdminInquirySummary(candidate)) throw new Error("502");
      return candidate;
    });

    const { container } = renderPage(await AdminPage());
    const inboxCard = screen.getByRole("link", { name: /کارتابل استعلام‌ها/ });
    expect(within(inboxCard).queryByLabelText("خلاصه استعلام‌ها")).not.toBeInTheDocument();
    expect(within(inboxCard).queryByText(/-1|−۱/)).not.toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it("does not fetch or render inquiry card for OPERATOR without INQUIRY_OPERATIONS", async () => {
    getAdminAccessMock.mockResolvedValue({
      status: 200,
      account: {
        id: "op-1",
        mobile: "+989133333333",
        displayName: "اپراتور",
        email: null,
        companyName: null,
        role: "OPERATOR",
        status: "ACTIVE",
        createdAt: "2026-10-10T08:00:00.000Z",
        lastLoginAt: null,
        capabilities: ["MANAGEMENT_ACCESS", "CONTENT_MANAGEMENT"],
      },
    });

    const { container } = renderPage(await AdminPage());
    expect(getAdminInquirySummaryMock).not.toHaveBeenCalled();
    expect(screen.queryByRole("link", { name: /کارتابل استعلام‌ها/ })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /^محصولات/ })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it("redirects 401 to /auth/login", async () => {
    getAdminAccessMock.mockResolvedValue({ status: 401 });
    await expect(AdminPage()).rejects.toThrow("REDIRECT:/auth/login");
  });
});
