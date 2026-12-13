import "server-only";
import { protectedHeaders } from "@/lib/auth";
import type {
  AdminNotificationItem,
  AdminNotificationsResponse,
  NotificationDeliveryItem,
  NotificationDeliveryStatus,
} from "./types";

export class AdminNotificationsApiError extends Error {
  constructor(
    public status: number,
    public code = "failed",
  ) {
    super("Admin notifications API error");
  }
}

const backend = (process.env.BACKEND_API_URL ?? "http://127.0.0.1:3001/api/v1").replace(/\/$/, "");
const statuses: NotificationDeliveryStatus[] = ["PENDING", "SENT", "FAILED", "SKIPPED"];
const isRecord = (value: unknown): value is Record<string, unknown> => Boolean(value) && typeof value === "object";

function isNotificationItem(value: unknown): value is AdminNotificationItem {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "string" &&
    (value.inquiryId === null || typeof value.inquiryId === "string") &&
    typeof value.kind === "string" &&
    typeof value.title === "string" &&
    typeof value.body === "string" &&
    typeof value.href === "string" &&
    (value.readAt === null || typeof value.readAt === "string") &&
    typeof value.createdAt === "string"
  );
}

function isDeliveryItem(value: unknown): value is NotificationDeliveryItem {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "string" &&
    (value.inquiryId === null || typeof value.inquiryId === "string") &&
    typeof value.channel === "string" &&
    typeof value.template === "string" &&
    typeof value.recipientMasked === "string" &&
    typeof value.provider === "string" &&
    (value.providerMessageId === null || typeof value.providerMessageId === "string") &&
    statuses.includes(value.status as NotificationDeliveryStatus) &&
    Number.isInteger(value.attemptCount) &&
    (value.lastError === null || typeof value.lastError === "string") &&
    (value.lastAttemptAt === null || typeof value.lastAttemptAt === "string") &&
    (value.sentAt === null || typeof value.sentAt === "string") &&
    typeof value.createdAt === "string"
  );
}

function isNotificationsResponse(value: unknown): value is AdminNotificationsResponse {
  if (!isRecord(value)) return false;
  return (
    Number.isInteger(value.unreadCount) &&
    Array.isArray(value.notifications) &&
    value.notifications.every(isNotificationItem) &&
    Array.isArray(value.deliveries) &&
    value.deliveries.every(isDeliveryItem)
  );
}

async function request(path: string, init: RequestInit = {}) {
  const response = await fetch(`${backend}${path}`, {
    ...init,
    cache: "no-store",
    headers: {
      ...(await protectedHeaders(Boolean(init.method && init.method !== "GET"))),
      ...(init.headers ?? {}),
    },
  });
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { code?: unknown } | null;
    const code = typeof body?.code === "string" ? body.code : response.status === 409 ? "conflict" : "failed";
    throw new AdminNotificationsApiError(response.status, code);
  }
  return response;
}

export async function listAdminNotifications(limit = 30): Promise<AdminNotificationsResponse> {
  const response = await request(`/admin/notifications?limit=${encodeURIComponent(String(limit))}`);
  const payload = await response.json();
  if (!isNotificationsResponse(payload)) {
    throw new AdminNotificationsApiError(502, "invalid_response");
  }
  return payload;
}

export async function markNotificationRead(id: string): Promise<void> {
  await request(`/admin/notifications/${encodeURIComponent(id)}/read`, { method: "POST" });
}

export async function markAllNotificationsRead(): Promise<void> {
  await request("/admin/notifications/read-all", { method: "POST" });
}

export async function retryNotificationDelivery(id: string): Promise<NotificationDeliveryItem> {
  const response = await request(`/admin/notifications/deliveries/${encodeURIComponent(id)}/retry`, {
    method: "POST",
  });
  const payload = await response.json();
  if (!isDeliveryItem(payload)) {
    throw new AdminNotificationsApiError(502, "invalid_response");
  }
  return payload;
}
