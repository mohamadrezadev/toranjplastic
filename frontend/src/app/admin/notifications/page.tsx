import type { Metadata } from "next";
import { Card } from "@astryxdesign/core/Card";
import { HStack } from "@astryxdesign/core/HStack";
import { Table, TableBody, TableCell, TableHeader, TableHeaderCell, TableRow } from "@astryxdesign/core/Table";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { redirect } from "next/navigation";
import { AdminPage } from "@/components/admin/AdminContent";
import { Alert, EmptyState } from "@/components/feedback";
import { Button, DirectionalData, StatusBadge, type StatusBadgeTone } from "@/components/ui";
import {
  listAdminNotifications,
  markAllNotificationsReadAction,
  markNotificationReadAction,
  retryDeliveryAction,
  type NotificationDeliveryStatus,
} from "@/features/admin-notifications";
import { getAdminAccess, hasCapability } from "@/lib/auth";
import styles from "./Notifications.module.css";

export const metadata: Metadata = { title: "اعلان‌ها و پیامک‌ها", robots: { index: false, follow: false } };
export const instant = false;

const deliveryStatusLabel: Record<NotificationDeliveryStatus, string> = {
  PENDING: "در انتظار",
  SENT: "موفق",
  FAILED: "ناموفق",
  SKIPPED: "ردشده",
};

const deliveryStatusTone: Record<NotificationDeliveryStatus, StatusBadgeTone> = {
  PENDING: "warning",
  SENT: "success",
  FAILED: "error",
  SKIPPED: "neutral",
};

const templateLabel: Record<string, string> = {
  INQUIRY_CREATED_CUSTOMER: "تأیید استعلام (مشتری)",
  INQUIRY_CREATED_ADMIN: "استعلام جدید (مدیر)",
  INQUIRY_MESSAGE_CUSTOMER: "پیام کارشناس (مشتری)",
  QUOTATION_ISSUED_CUSTOMER: "صدور پیش‌فاکتور (مشتری)",
  PASSWORD_RESET_OTP: "کد تأیید",
};

function formatDate(iso: string) {
  try {
    return new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium", timeStyle: "short" }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default async function AdminNotificationsPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; error?: string }>;
}) {
  const access = await getAdminAccess();
  if (access.status === 401) redirect("/auth/login");
  if (!access.account || !hasCapability(access.account, "INQUIRY_OPERATIONS")) {
    return (
      <AdminPage title="اعلان‌ها و پیامک‌ها" subtitle="مدیریت اعلان‌های استعلام و وضعیت ارسال پیامک‌ها.">
        <Alert variant="danger" title="شما مجوز مشاهده اعلان‌ها را ندارید." />
      </AdminPage>
    );
  }

  const query = await searchParams;
  let data: Awaited<ReturnType<typeof listAdminNotifications>>;
  try {
    data = await listAdminNotifications(30);
  } catch {
    return (
      <AdminPage title="اعلان‌ها و پیامک‌ها" subtitle="مدیریت اعلان‌های استعلام و وضعیت ارسال پیامک‌ها.">
        <Alert variant="danger" title="دریافت اعلان‌ها ممکن نشد. لطفاً دوباره تلاش کنید." />
      </AdminPage>
    );
  }

  return (
    <AdminPage
      title="اعلان‌ها و پیامک‌ها"
      subtitle={`تعداد اعلان‌های خوانده‌نشده: ${data.unreadCount.toLocaleString("fa-IR")}`}
      actions={
        data.unreadCount > 0 ? (
          <form action={markAllNotificationsReadAction}>
            <Button type="submit" variant="secondary">
              علامت‌گذاری همه به‌عنوان خوانده‌شده
            </Button>
          </form>
        ) : undefined
      }
    >
      <VStack gap={5}>
        {query.success === "read" ? <Alert variant="success" title="اعلان به‌عنوان خوانده‌شده ثبت شد." /> : null}
        {query.success === "read-all" ? <Alert variant="success" title="همه اعلان‌ها خوانده‌شده شدند." /> : null}
        {query.success === "retry" ? <Alert variant="success" title="تلاش مجدد ارسال پیامک با موفقیت انجام شد." /> : null}
        {query.error === "retry-failed" ? (
          <Alert variant="danger" title="تلاش مجدد ناموفق بود. جزئیات خطا در جدول زیر ثبت شده است." />
        ) : null}
        {query.error && query.error !== "retry-failed" ? (
          <Alert variant="danger" title="انجام عملیات ممکن نشد. لطفاً دوباره تلاش کنید." />
        ) : null}

        <section className={styles.section} aria-labelledby="admin-notifications-heading">
          <h2 id="admin-notifications-heading">اعلان‌های پنل مدیریت</h2>
          {data.notifications.length === 0 ? (
            <EmptyState
              title="اعلانی ثبت نشده است"
              description="پس از ثبت استعلام جدید، اعلان آن در این بخش نمایش داده می‌شود."
            />
          ) : (
            <VStack gap={3}>
              {data.notifications.map((item) => (
                <article
                  key={item.id}
                  className={[styles.notificationCard, !item.readAt ? styles.unread : ""].filter(Boolean).join(" ")}
                >
                  <HStack gap={3} hAlign="between" wrap="wrap">
                    <VStack gap={1}>
                      <HStack gap={2} vAlign="center" wrap="wrap">
                        <Text as="span" type="body" weight="bold">
                          {item.title}
                        </Text>
                        <StatusBadge
                          label={item.readAt ? "خوانده‌شده" : "جدید"}
                          tone={item.readAt ? "neutral" : "info"}
                        />
                      </HStack>
                      <Text as="p" type="supporting" color="secondary" className={styles.metaText}>
                        {item.body}
                      </Text>
                      <Text as="span" type="supporting" color="secondary">
                        {formatDate(item.createdAt)}
                      </Text>
                    </VStack>
                    <HStack gap={2} wrap="wrap">
                      <Button href={item.href} variant="secondary">
                        مشاهده استعلام
                      </Button>
                      {!item.readAt ? (
                        <form action={markNotificationReadAction.bind(null, item.id)}>
                          <Button type="submit" variant="ghost">
                            خوانده شد
                          </Button>
                        </form>
                      ) : null}
                    </HStack>
                  </HStack>
                </article>
              ))}
            </VStack>
          )}
        </section>

        <section className={styles.section} aria-labelledby="admin-deliveries-heading">
          <h2 id="admin-deliveries-heading">تاریخچه ارسال پیامک</h2>
          {data.deliveries.length === 0 ? (
            <EmptyState
              title="سابقه ارسال پیامکی وجود ندارد"
              description="پس از ثبت استعلام یا صدور پیش‌فاکتور، وضعیت ارسال پیامک‌ها اینجا ثبت می‌شود."
            />
          ) : (
            <>
              <div className={styles.tableWrap}>
                <Table aria-label="تاریخچه ارسال پیامک" dividers="rows" density="compact" hasHover>
                  <colgroup>
                    <col style={{ width: "23%" }} />
                    <col style={{ width: "14%" }} />
                    <col style={{ width: "12%" }} />
                    <col style={{ width: "10%" }} />
                    <col style={{ width: "7%" }} />
                    <col style={{ width: "19%" }} />
                    <col style={{ width: "15%" }} />
                  </colgroup>
                  <TableHeader>
                    <TableRow>
                      <TableHeaderCell>قالب</TableHeaderCell>
                      <TableHeaderCell>گیرنده</TableHeaderCell>
                      <TableHeaderCell>سرویس</TableHeaderCell>
                      <TableHeaderCell>وضعیت</TableHeaderCell>
                      <TableHeaderCell>تلاش</TableHeaderCell>
                      <TableHeaderCell>زمان</TableHeaderCell>
                      <TableHeaderCell>عملیات</TableHeaderCell>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.deliveries.map((delivery) => (
                      <TableRow key={delivery.id}>
                        <TableCell>
                          <VStack gap={1} className={styles.cellStack}>
                            <Text as="span">{templateLabel[delivery.template] ?? <DirectionalData>{delivery.template}</DirectionalData>}</Text>
                            {delivery.lastError ? (
                              <Text as="span" type="supporting" color="secondary" className={styles.metaText}>
                                {delivery.lastError}
                              </Text>
                            ) : null}
                          </VStack>
                        </TableCell>
                        <TableCell>
                          <DirectionalData className={styles.nowrapText}>{delivery.recipientMasked}</DirectionalData>
                        </TableCell>
                        <TableCell>
                          <DirectionalData className={styles.wrapText}>{delivery.provider}</DirectionalData>
                        </TableCell>
                        <TableCell>
                          <StatusBadge
                            label={deliveryStatusLabel[delivery.status]}
                            tone={deliveryStatusTone[delivery.status]}
                          />
                        </TableCell>
                        <TableCell>{delivery.attemptCount.toLocaleString("fa-IR")}</TableCell>
                        <TableCell>{formatDate(delivery.lastAttemptAt ?? delivery.createdAt)}</TableCell>
                        <TableCell>
                          {delivery.status === "FAILED" ? (
                            <form action={retryDeliveryAction.bind(null, delivery.id)}>
                              <Button type="submit" variant="secondary" wrapLabel>
                                تلاش مجدد
                              </Button>
                            </form>
                          ) : delivery.inquiryId ? (
                            <Button href={`/admin/inquiries/${delivery.inquiryId}`} variant="ghost">
                              استعلام
                            </Button>
                          ) : (
                            <Text as="span" color="secondary">—</Text>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className={styles.mobileCards} role="list" aria-label="فهرست اعلان‌ها">
                {data.deliveries.map((delivery) => (
                  <Card key={delivery.id} variant="muted" role="listitem">
                    <VStack gap={2} padding={4}>
                      <HStack gap={2} hAlign="between" wrap="wrap">
                        <Text as="span" weight="bold">
                          {templateLabel[delivery.template] ?? <DirectionalData>{delivery.template}</DirectionalData>}
                        </Text>
                        <StatusBadge
                          label={deliveryStatusLabel[delivery.status]}
                          tone={deliveryStatusTone[delivery.status]}
                        />
                      </HStack>
                      <Text as="span" type="supporting" color="secondary">
                        گیرنده: <DirectionalData>{delivery.recipientMasked}</DirectionalData> — سرویس:{" "}
                        <DirectionalData>{delivery.provider}</DirectionalData>
                      </Text>
                      <Text as="span" type="supporting" color="secondary">
                        تعداد تلاش: {delivery.attemptCount.toLocaleString("fa-IR")} —{" "}
                        {formatDate(delivery.lastAttemptAt ?? delivery.createdAt)}
                      </Text>
                      {delivery.lastError ? (
                        <Text as="p" type="supporting" color="secondary" className={styles.metaText}>
                          {delivery.lastError}
                        </Text>
                      ) : null}
                      {delivery.status === "FAILED" ? (
                        <form action={retryDeliveryAction.bind(null, delivery.id)}>
                          <Button type="submit" variant="secondary">
                            تلاش مجدد
                          </Button>
                        </form>
                      ) : null}
                    </VStack>
                  </Card>
                ))}
              </div>
            </>
          )}
        </section>
      </VStack>
    </AdminPage>
  );
}
