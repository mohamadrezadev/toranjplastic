import { render, screen } from "@testing-library/react";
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
    expect(await axe(container)).toHaveNoViolations();
  });
});
