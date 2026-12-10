// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

const { redirectMock, roleMock, statusMock } = vi.hoisted(() => ({
  redirectMock: vi.fn((destination: string) => {
    throw new Error(`REDIRECT:${destination}`);
  }),
  roleMock: vi.fn(),
  statusMock: vi.fn(),
}));

vi.mock("next/navigation", () => ({ redirect: redirectMock }));
vi.mock("./api", () => ({
  AdminUsersApiError: class AdminUsersApiError extends Error {
    constructor(
      public status: number,
      public code = "failed",
    ) {
      super("Admin users API error");
    }
  },
  changeManagedUserRole: roleMock,
  changeManagedUserStatus: statusMock,
}));

import { changeUserRoleAction, changeUserStatusAction } from "./actions";
import { AdminUsersApiError } from "./api";

describe("admin users actions", () => {
  beforeEach(() => vi.clearAllMocks());

  it("submits versioned role and status updates", async () => {
    roleMock.mockResolvedValue({});
    statusMock.mockResolvedValue({});

    const roleForm = new FormData();
    roleForm.set("role", "SALES");
    roleForm.set("expectedVersion", "1");

    const statusForm = new FormData();
    statusForm.set("status", "DISABLED");
    statusForm.set("expectedVersion", "2");

    await expect(changeUserRoleAction("u/1", roleForm)).rejects.toThrow(
      "REDIRECT:/admin/users/u%2F1?success=role",
    );
    await expect(changeUserStatusAction("u/1", statusForm)).rejects.toThrow(
      "REDIRECT:/admin/users/u%2F1?success=status",
    );

    expect(roleMock).toHaveBeenCalledWith("u/1", "SALES", 1);
    expect(statusMock).toHaveBeenCalledWith("u/1", "DISABLED", 2);
  });

  it("maps API and generic failures to encoded error query codes", async () => {
    roleMock.mockRejectedValue(new AdminUsersApiError(409, "USER_VERSION_CONFLICT"));
    statusMock.mockRejectedValue(new Error("boom"));

    await expect(changeUserRoleAction("u1", new FormData())).rejects.toThrow(
      "REDIRECT:/admin/users/u1?error=USER_VERSION_CONFLICT",
    );
    await expect(changeUserStatusAction("u1", new FormData())).rejects.toThrow(
      "REDIRECT:/admin/users/u1?error=failed",
    );
  });
});
