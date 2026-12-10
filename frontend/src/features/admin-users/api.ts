import "server-only";
import { protectedHeaders, type Capability } from "@/lib/auth";
import type {
  AdminUserDetail,
  AdminUserRoleHistoryItem,
  AdminUsersFilters,
  AdminUsersPage,
  AdminUserSummary,
  ManagedUserRole,
  ManagedUserStatus,
  MutableUserStatus,
} from "./types";

export class AdminUsersApiError extends Error {
  constructor(
    public status: number,
    public code = "failed",
  ) {
    super("Admin users API error");
  }
}

const backend = (process.env.BACKEND_API_URL ?? "http://127.0.0.1:3001/api/v1").replace(/\/$/, "");
const isRecord = (value: unknown): value is Record<string, unknown> => Boolean(value) && typeof value === "object";
const roles: ManagedUserRole[] = ["CUSTOMER", "ADMIN", "SALES", "OPERATOR"];
const statuses: ManagedUserStatus[] = ["ACTIVE", "SUSPENDED", "DISABLED"];
const capabilityValues: Capability[] = [
  "MANAGEMENT_ACCESS",
  "STAFF_MANAGEMENT",
  "INQUIRY_OPERATIONS",
  "CONTENT_MANAGEMENT",
  "QUOTATION_MANAGEMENT",
];

export function isAdminUserSummary(value: unknown): value is AdminUserSummary {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "string" &&
    typeof value.mobile === "string" &&
    typeof value.displayName === "string" &&
    (value.email === null || typeof value.email === "string") &&
    (value.companyName === null || typeof value.companyName === "string") &&
    roles.includes(value.role as ManagedUserRole) &&
    statuses.includes(value.status as ManagedUserStatus) &&
    Number.isInteger(value.version) &&
    (value.lastLoginAt === null || typeof value.lastLoginAt === "string") &&
    typeof value.createdAt === "string" &&
    typeof value.updatedAt === "string" &&
    Array.isArray(value.capabilities) &&
    value.capabilities.every((cap) => capabilityValues.includes(cap as Capability))
  );
}

export function isRoleHistoryItem(value: unknown): value is AdminUserRoleHistoryItem {
  if (!isRecord(value) || !isRecord(value.actor)) return false;
  return (
    typeof value.id === "string" &&
    roles.includes(value.previousRole as ManagedUserRole) &&
    roles.includes(value.nextRole as ManagedUserRole) &&
    Number.isInteger(value.resultingVersion) &&
    typeof value.createdAt === "string" &&
    typeof value.actor.id === "string" &&
    typeof value.actor.displayName === "string" &&
    roles.includes(value.actor.role as ManagedUserRole)
  );
}

async function fail(response: Response): Promise<never> {
  let code =
    response.status === 403
      ? "forbidden"
      : response.status === 409
        ? "conflict"
        : response.status === 400
          ? "validation"
          : "failed";
  try {
    const body: unknown = await response.json();
    if (isRecord(body) && typeof body.code === "string") code = body.code;
  } catch {
    /* keep generic code */
  }
  throw new AdminUsersApiError(response.status, code);
}

async function request(path: string, init: RequestInit = {}) {
  const mutating = Boolean(init.method && init.method !== "GET");
  const response = await fetch(`${backend}/admin/users${path}`, {
    ...init,
    cache: "no-store",
    headers: {
      Accept: "application/json",
      ...(await protectedHeaders(mutating)),
      ...init.headers,
    },
  });
  if (!response.ok) return fail(response);
  return response.json() as Promise<unknown>;
}

export async function listManagedUsers(filters: AdminUsersFilters = {}): Promise<AdminUsersPage> {
  const query = new URLSearchParams({
    page: String(filters.page ?? 1),
    pageSize: String(filters.pageSize ?? 20),
  });
  if (filters.q?.trim()) query.set("q", filters.q.trim());
  if (filters.role) query.set("role", filters.role);
  if (filters.status) query.set("status", filters.status);

  const value = await request(`?${query}`);
  if (
    !isRecord(value) ||
    !Array.isArray(value.items) ||
    !value.items.every(isAdminUserSummary) ||
    ![value.page, value.pageSize, value.total, value.pageCount].every(Number.isInteger)
  ) {
    throw new AdminUsersApiError(502);
  }
  return value as unknown as AdminUsersPage;
}

export async function getManagedUser(id: string): Promise<AdminUserDetail> {
  const value = await request(`/${encodeURIComponent(id)}`);
  if (
    !isAdminUserSummary(value) ||
    !isRecord(value) ||
    !Array.isArray(value.roleHistory) ||
    !value.roleHistory.every(isRoleHistoryItem)
  ) {
    throw new AdminUsersApiError(502);
  }
  return value as unknown as AdminUserDetail;
}

async function mutate(path: string, body: unknown): Promise<AdminUserSummary> {
  const value = await request(path, {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!isAdminUserSummary(value)) throw new AdminUsersApiError(502);
  return value;
}

export const changeManagedUserRole = (
  id: string,
  role: ManagedUserRole,
  expectedVersion: number,
) => mutate(`/${encodeURIComponent(id)}/role`, { role, expectedVersion });

export const changeManagedUserStatus = (
  id: string,
  status: MutableUserStatus,
  expectedVersion: number,
) => mutate(`/${encodeURIComponent(id)}/status`, { status, expectedVersion });
