// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

const { protectedHeadersMock } = vi.hoisted(() => ({
  protectedHeadersMock: vi.fn(),
}));
vi.mock("@/lib/auth", () => ({ protectedHeaders: protectedHeadersMock }));

import {
  AdminUsersApiError,
  changeManagedUserRole,
  changeManagedUserStatus,
  getManagedUser,
  isAdminUserSummary,
  listManagedUsers,
} from "./api";

const userSummary = {
  id: "user/1",
  mobile: "+989121111111",
  displayName: "مشتری نمونه",
  email: "cust@example.com",
  companyName: "پارس پلیمر",
  role: "CUSTOMER",
  status: "ACTIVE",
  version: 0,
  createdAt: "2026-12-10T00:00:00.000Z",
  updatedAt: "2026-12-10T00:00:00.000Z",
  lastLoginAt: null,
  capabilities: [],
};

const roleHistoryItem = {
  id: "rh-1",
  previousRole: "CUSTOMER",
  nextRole: "SALES",
  resultingVersion: 1,
  createdAt: "2026-12-10T01:00:00.000Z",
  actor: { id: "admin-1", displayName: "مدیر کل", role: "ADMIN" },
};

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });

describe("admin users API", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.clearAllMocks();
    vi.stubGlobal("fetch", vi.fn());
    protectedHeadersMock.mockResolvedValue({ cookie: "toranj_session=s1" });
  });

  it("validates managed user summary shape across all roles", () => {
    expect(isAdminUserSummary(userSummary)).toBe(true);
    expect(
      isAdminUserSummary({
        ...userSummary,
        role: "SALES",
        capabilities: ["MANAGEMENT_ACCESS", "INQUIRY_OPERATIONS"],
      }),
    ).toBe(true);
    expect(isAdminUserSummary({ ...userSummary, role: "SUPER_ADMIN" })).toBe(false);
    expect(isAdminUserSummary({ ...userSummary, version: "0" })).toBe(false);
  });

  it("lists users with search, role, status, and page query params", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      jsonResponse({ items: [userSummary], page: 2, pageSize: 20, total: 21, pageCount: 2 }),
    );
    const page = await listManagedUsers({ q: "0912", role: "CUSTOMER", status: "ACTIVE", page: 2 });
    expect(page.total).toBe(21);
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining("page=2&pageSize=20&q=0912&role=CUSTOMER&status=ACTIVE"),
      expect.objectContaining({ cache: "no-store" }),
    );
  });

  it("gets user detail with roleHistory and rejects malformed payloads", async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(jsonResponse({ ...userSummary, roleHistory: [roleHistoryItem] }))
      .mockResolvedValueOnce(jsonResponse({ ...userSummary, roleHistory: [{ bad: true }] }));

    const detail = await getManagedUser("user/1");
    expect(detail.roleHistory).toHaveLength(1);
    expect(fetch).toHaveBeenNthCalledWith(
      1,
      expect.stringContaining("/admin/users/user%2F1"),
      expect.any(Object),
    );
    await expect(getManagedUser("user/1")).rejects.toMatchObject({ status: 502 });
  });

  it("sends CSRF-protected role and status mutations and maps API error codes", async () => {
    protectedHeadersMock.mockResolvedValue({
      cookie: "toranj_session=s1",
      origin: "http://localhost:3000",
      "x-csrf-token": "csrf",
    });
    vi.mocked(fetch)
      .mockResolvedValueOnce(jsonResponse({ ...userSummary, role: "SALES", version: 1 }))
      .mockResolvedValueOnce(jsonResponse({ ...userSummary, status: "DISABLED", version: 2 }))
      .mockResolvedValueOnce(jsonResponse({ code: "USER_LAST_ADMIN_CONFLICT" }, 409));

    await changeManagedUserRole("user/1", "SALES", 0);
    await changeManagedUserStatus("user/1", "DISABLED", 1);

    expect(protectedHeadersMock).toHaveBeenCalledWith(true);
    expect(fetch).toHaveBeenNthCalledWith(
      1,
      expect.stringContaining("/admin/users/user%2F1/role"),
      expect.objectContaining({ method: "PATCH" }),
    );
    expect(fetch).toHaveBeenNthCalledWith(
      2,
      expect.stringContaining("/admin/users/user%2F1/status"),
      expect.objectContaining({ method: "PATCH" }),
    );

    await expect(changeManagedUserRole("user/1", "CUSTOMER", 2)).rejects.toEqual(
      expect.objectContaining<Partial<AdminUsersApiError>>({
        status: 409,
        code: "USER_LAST_ADMIN_CONFLICT",
      }),
    );
  });
});
