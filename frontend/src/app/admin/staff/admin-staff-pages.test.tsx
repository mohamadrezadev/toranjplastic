// @vitest-environment jsdom
import { InternationalizationProvider } from "@astryxdesign/core/i18n";
import { render, screen, within } from "@testing-library/react";
import { axe } from "jest-axe";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { astryxPersianOverrides } from "@/design-system/astryx-i18n";

const { getAdminAccessMock, listStaffMock, listAdminUsersMock } = vi.hoisted(() => ({
  getAdminAccessMock: vi.fn(),
  listStaffMock: vi.fn(),
  listAdminUsersMock: vi.fn(),
}));

vi.mock("@/lib/auth", () => ({
  getAdminAccess: getAdminAccessMock,
  hasCapability: (account: { capabilities: string[] }, capability: string) =>
    account.capabilities.includes(capability),
}));

vi.mock("@/features/admin-staff", () => ({
  listStaff: listStaffMock,
  listAdminUsers: listAdminUsersMock,
  UserResetLinkPanel: () => <div data-testid="reset-link-panel" />,
}));

import StaffPage from "./page";

function PersianAstryx({ children }: { children: ReactNode }) {
  return (
    <InternationalizationProvider locale="fa-IR" dir="rtl" overrides={astryxPersianOverrides}>
      {children}
    </InternationalizationProvider>
  );
}

const renderPage = (ui: ReactNode) => render(ui, { wrapper: PersianAstryx });

describe("Admin staff management page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getAdminAccessMock.mockResolvedValue({
      status: 200,
      account: {
        id: "admin-1",
        mobile: "+989120000000",
        displayName: "مدیر سامانه",
        email: null,
        companyName: null,
        role: "ADMIN",
        status: "ACTIVE",
        createdAt: "2026-10-10T00:00:00.000Z",
        lastLoginAt: null,
        capabilities: ["MANAGEMENT_ACCESS", "STAFF_MANAGEMENT"],
      },
    });
  });

  it("renders proportional 6-column colgroup widths, DirectionalData mobile, and passes axe", async () => {
    listStaffMock.mockResolvedValue({
      items: [
        {
          id: "staff-1",
          mobile: "+989121111111",
          displayName: "کارشناس فروش با نام کامل و عنوان شغلی طولانی",
          role: "SALES",
          status: "ACTIVE",
          version: 0,
          createdAt: "2026-12-01T00:00:00.000Z",
          updatedAt: "2026-12-09T00:00:00.000Z",
          lastLoginAt: null,
        },
      ],
      page: 1,
      pageSize: 20,
      total: 1,
      pageCount: 1,
    });
    listAdminUsersMock.mockResolvedValue([]);

    const { container } = renderPage(await StaffPage({ searchParams: Promise.resolve({}) }));
    expect(screen.getByRole("heading", { level: 1, name: "کاربران سازمانی" })).toBeInTheDocument();

    const table = screen.getByRole("table", { name: "فهرست کاربران سازمانی" });
    const colWidths = Array.from(table.querySelectorAll("colgroup col")).map((col) => (col as HTMLElement).style.width);
    expect(colWidths).toEqual(["24%", "18%", "16%", "13%", "14%", "15%"]);

    const mobileEl = within(table).getByText("+989121111111");
    expect(mobileEl).toHaveAttribute("dir", "ltr");
    expect(mobileEl).toHaveClass("ltr-data");
    expect(screen.getByRole("list", { name: "فهرست کاربران سازمانی (کارت)" })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
