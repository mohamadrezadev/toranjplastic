// @vitest-environment jsdom
import { InternationalizationProvider } from "@astryxdesign/core/i18n";
import { render, screen, within } from "@testing-library/react";
import { axe } from "jest-axe";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { astryxPersianOverrides } from "@/design-system/astryx-i18n";

const { getAdminAccessMock, listManagedUsersMock, getManagedUserMock } = vi.hoisted(() => ({
  getAdminAccessMock: vi.fn(),
  listManagedUsersMock: vi.fn(),
  getManagedUserMock: vi.fn(),
}));

vi.mock("@/lib/auth", () => ({
  getAdminAccess: getAdminAccessMock,
  hasCapability: (account: { capabilities: string[] }, capability: string) =>
    account.capabilities.includes(capability),
}));

vi.mock("@/features/admin-users", () => ({
  AdminUsersApiError: class AdminUsersApiError extends Error {
    constructor(public status: number, public code = "failed") {
      super("Admin users API error");
    }
  },
  listManagedUsers: listManagedUsersMock,
  getManagedUser: getManagedUserMock,
  changeUserRoleAction: vi.fn(),
  changeUserStatusAction: vi.fn(),
}));

import AdminUserDetailPage from "./[id]/page";
import AdminUsersPage from "./page";

function PersianAstryx({ children }: { children: ReactNode }) {
  return (
    <InternationalizationProvider locale="fa-IR" dir="rtl" overrides={astryxPersianOverrides}>
      {children}
    </InternationalizationProvider>
  );
}

const renderPage = (ui: ReactNode) => render(ui, { wrapper: PersianAstryx });

const adminAccount = {
  id: "admin-1",
  mobile: "+989120000000",
  displayName: "مدیر سامانه",
  email: null,
  companyName: null,
  role: "ADMIN" as const,
  status: "ACTIVE" as const,
  createdAt: "2026-10-10T00:00:00.000Z",
  lastLoginAt: null,
  capabilities: ["MANAGEMENT_ACCESS", "STAFF_MANAGEMENT"],
};

const customerUser = {
  id: "cust-1",
  mobile: "+989121234567",
  displayName: "مشتری نمونه",
  email: "cust@example.com",
  companyName: "صنایع پلاستیک نمونه",
  role: "CUSTOMER" as const,
  status: "ACTIVE" as const,
  version: 2,
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-09T00:00:00.000Z",
  lastLoginAt: null,
  capabilities: [],
};

describe("Admin user management pages", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getAdminAccessMock.mockResolvedValue({ status: 200, account: adminAccount });
  });

  it("renders user list, filters, mobile cards, and passes axe", async () => {
    listManagedUsersMock.mockResolvedValue({
      items: [customerUser],
      page: 1,
      pageSize: 20,
      total: 1,
      pageCount: 1,
    });

    const { container } = renderPage(
      await AdminUsersPage({ searchParams: Promise.resolve({ q: "0912" }) }),
    );

    expect(screen.getByRole("heading", { level: 1, name: "مدیریت کاربران" })).toBeInTheDocument();
    const table = screen.getByRole("table", { name: "فهرست کاربران ثبت‌نام‌شده" });
    expect(table).toBeInTheDocument();
    const colWidths = Array.from(table.querySelectorAll("colgroup col")).map((col) => (col as HTMLElement).style.width);
    expect(colWidths).toEqual(["16%", "15%", "18%", "13%", "10%", "13%", "15%"]);
    const mobileEl = within(table).getByText("+989121234567");
    expect(mobileEl).toHaveAttribute("dir", "ltr");
    expect(mobileEl).toHaveClass("ltr-data");
    expect(screen.getByRole("list", { name: "فهرست کاربران (کارت)" })).toBeInTheDocument();
    expect(screen.getAllByText("مشتری نمونه").length).toBeGreaterThanOrEqual(2);
    expect(listManagedUsersMock).toHaveBeenCalledWith({
      q: "0912",
      role: undefined,
      status: undefined,
      page: 1,
    });
    expect(await axe(container)).toHaveNoViolations();
  });

  it("shows forbidden notice without querying directory when user lacks STAFF_MANAGEMENT", async () => {
    getAdminAccessMock.mockResolvedValue({
      status: 200,
      account: { ...adminAccount, role: "SALES", capabilities: ["MANAGEMENT_ACCESS", "INQUIRY_OPERATIONS"] },
    });

    renderPage(await AdminUsersPage({ searchParams: Promise.resolve({}) }));
    expect(screen.getByRole("alert")).toHaveTextContent("شما اجازه مشاهده و مدیریت کاربران را ندارید.");
    expect(listManagedUsersMock).not.toHaveBeenCalled();
  });

  it("renders user detail with all 4 role options (including CUSTOMER), role history, and passes axe", async () => {
    getManagedUserMock.mockResolvedValue({
      ...customerUser,
      role: "SALES",
      capabilities: ["MANAGEMENT_ACCESS", "INQUIRY_OPERATIONS", "QUOTATION_MANAGEMENT"],
      roleHistory: [
        {
          id: "rh-1",
          previousRole: "CUSTOMER",
          nextRole: "SALES",
          resultingVersion: 2,
          createdAt: "2026-12-09T10:00:00.000Z",
          actor: { id: "admin-1", displayName: "مدیر سامانه", role: "ADMIN" },
        },
      ],
    });

    const { container } = renderPage(
      await AdminUserDetailPage({
        params: Promise.resolve({ id: "cust-1" }),
        searchParams: Promise.resolve({ success: "role" }),
      }),
    );

    expect(screen.getByRole("status", { name: "موفق" })).toHaveTextContent("نشست‌های فعال قبلی او باطل شدند");
    const roleSelect = screen.getByLabelText("نقش کاربر");
    const options = within(roleSelect).getAllByRole("option").map((opt) => (opt as HTMLOptionElement).value);
    expect(options).toEqual(["CUSTOMER", "ADMIN", "SALES", "OPERATOR"]);

    const historyList = screen.getByRole("list", { name: "تاریخچه تغییر نقش کاربر" });
    expect(historyList).toHaveTextContent("مشتری ← کارشناس فروش");
    expect(historyList).toHaveTextContent("مدیر سامانه");
    expect(await axe(container)).toHaveNoViolations();
  });

  it("disables self role/status mutations on own admin account", async () => {
    getManagedUserMock.mockResolvedValue({
      ...customerUser,
      id: "admin-1",
      role: "ADMIN",
      roleHistory: [],
    });

    renderPage(
      await AdminUserDetailPage({
        params: Promise.resolve({ id: "admin-1" }),
        searchParams: Promise.resolve({ error: "USER_LAST_ADMIN_CONFLICT" }),
      }),
    );

    expect(screen.getByRole("alert", { name: "خطا" })).toHaveTextContent("آخرین مدیر فعال");
    expect(screen.getByRole("button", { name: "ذخیره نقش" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "ذخیره وضعیت" })).toBeDisabled();
  });
});
