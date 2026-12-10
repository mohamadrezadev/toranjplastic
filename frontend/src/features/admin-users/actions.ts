"use server";

import { redirect } from "next/navigation";
import { AdminUsersApiError, changeManagedUserRole, changeManagedUserStatus } from "./api";
import type { ManagedUserRole, MutableUserStatus } from "./types";

const errorCode = (error: unknown) => (error instanceof AdminUsersApiError ? error.code : "failed");

export async function changeUserRoleAction(id: string, form: FormData) {
  try {
    await changeManagedUserRole(
      id,
      String(form.get("role") ?? "") as ManagedUserRole,
      Number(form.get("expectedVersion")),
    );
  } catch (error) {
    redirect(`/admin/users/${encodeURIComponent(id)}?error=${encodeURIComponent(errorCode(error))}`);
  }
  redirect(`/admin/users/${encodeURIComponent(id)}?success=role`);
}

export async function changeUserStatusAction(id: string, form: FormData) {
  try {
    await changeManagedUserStatus(
      id,
      String(form.get("status") ?? "") as MutableUserStatus,
      Number(form.get("expectedVersion")),
    );
  } catch (error) {
    redirect(`/admin/users/${encodeURIComponent(id)}?error=${encodeURIComponent(errorCode(error))}`);
  }
  redirect(`/admin/users/${encodeURIComponent(id)}?success=status`);
}
