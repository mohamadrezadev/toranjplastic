import { render, screen, within } from "@testing-library/react";
import { axe } from "jest-axe";
import { beforeEach, describe, expect, it, vi } from "vitest";
import AdminNotificationsPage from "./page";

const { getAdminAccessMock, listAdminNotificationsMock } = vi.hoisted(() => ({
  getAdminAccessMock: vi.fn(),
  listAdminNotificationsMock: vi.fn(),
}));

vi.mock("@/lib/auth", async () => {
  const actual = await vi.importActual<typeof import("@/lib/auth")>("@/lib/auth");
  return {
    ...actual,
    getAdminAccess: getAdminAccessMock,
  };
});

vi.mock("@/features/admin-notifications", () => ({
  listAdminNotifications: listAdminNotificationsMock,
  markAllNotificationsReadAction: vi.fn(),
  markNotificationReadAction: vi.fn(),
  retryDeliveryAction: vi.fn(),
}));

describe("AdminNotificationsPage", () => {
  beforeEach(() => {
    getAdminAccessMock.mockReset();
    listAdminNotificationsMock.mockReset();
    getAdminAccessMock.mockResolvedValue({
      status: 200,
      account: {
        id: "admin-1",
        mobile: "09120000000",
        displayName: "مدیر",
        role: "ADMIN",
        status: "ACTIVE",
        capabilities: ["MANAGEMENT_ACCESS", "INQUIRY_OPERATIONS"],
      },
    });
  });

  it("renders unread notifications, inquiry links, SMS deliveries, and retry action cleanly", async () => {
    listAdminNotificationsMock.mockResolvedValueOnce({
      unreadCount: 1,
      notifications: [
        {
          id: "notif-1",
          inquiryId: "inq-1",
          kind: "INQUIRY_CREATED",
          title: "استعلام جدید (TRJ-AB23CD)",
          body: "درخواست محصول توسط علی رضایی ثبت شد.",
          href: "/admin/inquiries/inq-1",
          readAt: null,
          createdAt: "2026-12-13T06:00:00.000Z",
        },
      ],
      deliveries: [
        {
          id: "del-1",
          inquiryId: "inq-1",
          channel: "SMS",
          template: "INQUIRY_CREATED_CUSTOMER",
          recipientMasked: "0912***456",
          provider: "kavenegar",
          providerMessageId: null,
          status: "FAILED",
          attemptCount: 1,
          lastError: "اعتبار کافی نیست",
          lastAttemptAt: "2026-12-13T06:00:01.000Z",
          sentAt: null,
          createdAt: "2026-12-13T06:00:00.000Z",
        },
      ],
    });

    const { container } = render(await AdminNotificationsPage({ searchParams: Promise.resolve({}) }));
    expect(screen.getByRole("heading", { level: 1, name: "اعلان‌ها و پیامک‌ها" })).toBeVisible();
    expect(screen.getByText("استعلام جدید (TRJ-AB23CD)")).toBeVisible();
    expect(screen.getByRole("link", { name: "مشاهده استعلام" })).toHaveAttribute(
      "href",
      "/admin/inquiries/inq-1",
    );
    expect(screen.getAllByText("0912***456").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByRole("button", { name: "تلاش مجدد" }).length).toBeGreaterThanOrEqual(1);
    const table = screen.getByRole("table", { name: "تاریخچه ارسال پیامک" });
    const colWidths = Array.from(table.querySelectorAll("colgroup col")).map((col) => (col as HTMLElement).style.width);
    expect(colWidths).toEqual(["23%", "14%", "12%", "10%", "7%", "19%", "15%"]);
    expect(within(table).getByText("0912***456")).toHaveClass("ltr-data");
    expect(within(table).getByText("kavenegar")).toHaveClass("ltr-data");
    const mobileCards = screen.getByRole("list", { name: "فهرست اعلان‌ها" });
    expect(mobileCards).toBeInTheDocument();
    expect(within(mobileCards).getAllByRole("listitem")).toHaveLength(1);
    expect(await axe(container)).toHaveNoViolations();
  });

  it("isolates unknown delivery.template keys in DirectionalData across table and mobile cards", async () => {
    listAdminNotificationsMock.mockResolvedValueOnce({
      unreadCount: 0,
      notifications: [],
      deliveries: [
        {
          id: "del-unknown",
          inquiryId: null,
          channel: "SMS",
          template: "CUSTOM_SMS_TEMPLATE",
          recipientMasked: "0912***789",
          provider: "kavenegar",
          providerMessageId: null,
          status: "SENT",
          attemptCount: 1,
          lastError: null,
          lastAttemptAt: "2026-12-13T06:00:01.000Z",
          sentAt: "2026-12-13T06:00:01.000Z",
          createdAt: "2026-12-13T06:00:00.000Z",
        },
      ],
    });

    const { container } = render(await AdminNotificationsPage({ searchParams: Promise.resolve({}) }));
    const table = screen.getByRole("table", { name: "تاریخچه ارسال پیامک" });
    const tableTemplate = within(table).getByText("CUSTOM_SMS_TEMPLATE");
    expect(tableTemplate).toHaveAttribute("dir", "ltr");
    expect(tableTemplate).toHaveClass("ltr-data");
    const mobileCards = screen.getByRole("list", { name: "فهرست اعلان‌ها" });
    const cardTemplate = within(mobileCards).getByText("CUSTOM_SMS_TEMPLATE");
    expect(cardTemplate).toHaveAttribute("dir", "ltr");
    expect(cardTemplate).toHaveClass("ltr-data");
    expect(await axe(container)).toHaveNoViolations();
  });
});
