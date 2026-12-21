import { beforeEach, describe, expect, it, vi } from "vitest";

const { cookiesMock, redirectMock, getAccountAccessMock } = vi.hoisted(() => ({
  cookiesMock: vi.fn(),
  redirectMock: vi.fn((destination: string) => {
    throw new Error(`REDIRECT:${destination}`);
  }),
  getAccountAccessMock: vi.fn(),
}));

vi.mock("next/headers", () => ({ cookies: cookiesMock }));
vi.mock("next/navigation", () => ({ redirect: redirectMock }));
vi.mock("@/lib/auth", () => ({ getAccountAccess: getAccountAccessMock }));

import { loginDestination, safeCustomerNext } from "./auth-routing";
import { redirectIfAuthenticated } from "./session-redirect";

describe("auth-routing next path sanitization", () => {
  it("accepts clean normalized /account and /inquiry paths for customers", () => {
    expect(safeCustomerNext("/account")).toBe("/account");
    expect(safeCustomerNext("/account/inquiries?status=QUOTED#summary")).toBe(
      "/account/inquiries?status=QUOTED#summary",
    );
    expect(safeCustomerNext("/inquiry/product?slug=s1")).toBe("/inquiry/product?slug=s1");
    expect(loginDestination("/admin/inquiries?page=2", true)).toBe("/admin/inquiries?page=2");
  });

  it.each([
    "/account/\r\nLocation: https://evil.com",
    "/account/%0d%0aLocation:%20https://evil.com",
    "/account/\u0000admin",
    "/account/\t/inquiries",
    "/account/\u007f",
    "/account\\evil",
    "/\\evil.com",
    "/account/../admin",
    "/account/..%2fadmin",
    "/account/%2e%2e/admin",
    "/%2f/evil.com",
    "//evil.com",
    "///evil.com",
    "https://evil.com/account",
    "http://local.invalid/account",
    "/auth/login",
    "/auth/complete-profile",
    "/account-evil",
    "/inquiry-evil",
  ])("rejects unsafe customer next path %j", (unsafeNext) => {
    expect(safeCustomerNext(unsafeNext)).toBe("");
    expect(loginDestination(unsafeNext, false)).toBe("/account");
  });

  it.each([
    "/admin/\r\nLocation: https://evil.com",
    "/admin/%0d%0a",
    "/admin/../account",
    "/admin/%2e%2e/account",
    "/admin\\evil",
    "/%2f/evil.com",
    "//evil.com",
    "/admin-evil",
    "/auth/login",
    "/account",
  ])("falls back to /admin for unsafe staff next path %j", (unsafeNext) => {
    expect(loginDestination(unsafeNext, true)).toBe("/admin");
  });
});

describe("redirectIfAuthenticated", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("does nothing when toranj_session cookie is absent", async () => {
    cookiesMock.mockResolvedValue({ get: () => undefined });
    await expect(redirectIfAuthenticated("/account")).resolves.toBeUndefined();
    expect(getAccountAccessMock).not.toHaveBeenCalled();
    expect(redirectMock).not.toHaveBeenCalled();
  });

  it("redirects an active customer to safe next or /account", async () => {
    cookiesMock.mockResolvedValue({ get: () => ({ value: "cust-session" }) });
    getAccountAccessMock.mockResolvedValue({
      status: 200,
      account: { role: "CUSTOMER", profileCompleted: true },
    });

    await expect(redirectIfAuthenticated("/inquiry/product?slug=s1")).rejects.toThrow(
      "REDIRECT:/inquiry/product?slug=s1",
    );
    await expect(redirectIfAuthenticated("/admin/inquiries")).rejects.toThrow("REDIRECT:/account");
    await expect(redirectIfAuthenticated("//attacker.example")).rejects.toThrow("REDIRECT:/account");
    await expect(
      redirectIfAuthenticated("/account/\r\nLocation: https://evil.com"),
    ).rejects.toThrow("REDIRECT:/account");
    await expect(redirectIfAuthenticated("/account/../admin")).rejects.toThrow("REDIRECT:/account");
    await expect(redirectIfAuthenticated("/account/%2e%2e/admin")).rejects.toThrow("REDIRECT:/account");
  });

  it("redirects staff accounts to safe /admin next or /admin", async () => {
    cookiesMock.mockResolvedValue({ get: () => ({ value: "admin-session" }) });
    getAccountAccessMock.mockResolvedValue({
      status: 200,
      account: { role: "ADMIN", profileCompleted: true },
    });

    await expect(redirectIfAuthenticated("/admin/inquiries")).rejects.toThrow(
      "REDIRECT:/admin/inquiries",
    );
    await expect(redirectIfAuthenticated("/account")).rejects.toThrow("REDIRECT:/admin");
  });

  it("redirects incomplete OTP profiles to /auth/complete-profile", async () => {
    cookiesMock.mockResolvedValue({ get: () => ({ value: "otp-session" }) });
    getAccountAccessMock.mockResolvedValue({
      status: 200,
      account: { role: "CUSTOMER", profileCompleted: false },
    });

    await expect(redirectIfAuthenticated("/inquiry/product")).rejects.toThrow(
      "REDIRECT:/auth/complete-profile?next=%2Finquiry%2Fproduct",
    );
  });

  it("fails open when session is invalid or outside request scope", async () => {
    cookiesMock.mockRejectedValueOnce(new Error("no request scope"));
    await expect(redirectIfAuthenticated()).resolves.toBeUndefined();

    cookiesMock.mockResolvedValue({ get: () => ({ value: "stale-session" }) });
    getAccountAccessMock.mockResolvedValueOnce({ status: 401 });
    await expect(redirectIfAuthenticated()).resolves.toBeUndefined();

    getAccountAccessMock.mockRejectedValueOnce(new Error("ECONNREFUSED"));
    await expect(redirectIfAuthenticated()).resolves.toBeUndefined();
    expect(redirectMock).not.toHaveBeenCalled();
  });
});
