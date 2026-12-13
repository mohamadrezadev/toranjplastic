"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  AdminNotificationsApiError,
  markAllNotificationsRead,
  markNotificationRead,
  retryNotificationDelivery,
} from "./api";

const errorCode = (error: unknown) =>
  error instanceof AdminNotificationsApiError ? error.code : "failed";

export async function markNotificationReadAction(id: string) {
  try {
    await markNotificationRead(id);
  } catch (error) {
    redirect(`/admin/notifications?error=${encodeURIComponent(errorCode(error))}`);
  }
  revalidatePath("/admin/notifications");
  redirect("/admin/notifications?success=read");
}

export async function markAllNotificationsReadAction() {
  try {
    await markAllNotificationsRead();
  } catch (error) {
    redirect(`/admin/notifications?error=${encodeURIComponent(errorCode(error))}`);
  }
  revalidatePath("/admin/notifications");
  redirect("/admin/notifications?success=read-all");
}

export async function retryDeliveryAction(id: string) {
  try {
    const result = await retryNotificationDelivery(id);
    revalidatePath("/admin/notifications");
    redirect(
      result.status === "SENT"
        ? "/admin/notifications?success=retry"
        : "/admin/notifications?error=retry-failed",
    );
  } catch (error) {
    if (error && typeof error === "object" && "digest" in error) throw error;
    redirect(`/admin/notifications?error=${encodeURIComponent(errorCode(error))}`);
  }
}
