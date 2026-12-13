export type NotificationDeliveryStatus = "PENDING" | "SENT" | "FAILED" | "SKIPPED";

export interface AdminNotificationItem {
  id: string;
  inquiryId: string | null;
  kind: string;
  title: string;
  body: string;
  href: string;
  readAt: string | null;
  createdAt: string;
}

export interface NotificationDeliveryItem {
  id: string;
  inquiryId: string | null;
  channel: string;
  template: string;
  recipientMasked: string;
  provider: string;
  providerMessageId: string | null;
  status: NotificationDeliveryStatus;
  attemptCount: number;
  lastError: string | null;
  lastAttemptAt: string | null;
  sentAt: string | null;
  createdAt: string;
}

export interface AdminNotificationsResponse {
  unreadCount: number;
  notifications: AdminNotificationItem[];
  deliveries: NotificationDeliveryItem[];
}
