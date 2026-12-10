import type { Capability } from "@/lib/auth";

export type ManagedUserRole = "CUSTOMER" | "ADMIN" | "SALES" | "OPERATOR";
export type ManagedUserStatus = "ACTIVE" | "DISABLED" | "SUSPENDED";
export type MutableUserStatus = "ACTIVE" | "DISABLED";

export interface AdminUserSummary {
  id: string;
  mobile: string;
  displayName: string;
  email: string | null;
  companyName: string | null;
  role: ManagedUserRole;
  status: ManagedUserStatus;
  version: number;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
  capabilities: Capability[];
}

export interface AdminUserRoleHistoryActor {
  id: string;
  displayName: string;
  role: ManagedUserRole;
}

export interface AdminUserRoleHistoryItem {
  id: string;
  previousRole: ManagedUserRole;
  nextRole: ManagedUserRole;
  resultingVersion: number;
  createdAt: string;
  actor: AdminUserRoleHistoryActor;
}

export interface AdminUserDetail extends AdminUserSummary {
  roleHistory: AdminUserRoleHistoryItem[];
}

export interface AdminUsersPage {
  items: AdminUserSummary[];
  page: number;
  pageSize: number;
  total: number;
  pageCount: number;
}

export interface AdminUsersFilters {
  q?: string;
  role?: ManagedUserRole;
  status?: ManagedUserStatus;
  page?: number;
  pageSize?: number;
}
