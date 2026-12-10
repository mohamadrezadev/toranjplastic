import type { Metadata } from "next";
import { Card } from "@astryxdesign/core/Card";
import { Grid } from "@astryxdesign/core/Grid";
import { HStack } from "@astryxdesign/core/HStack";
import { MetadataList, MetadataListItem } from "@astryxdesign/core/MetadataList";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { notFound, redirect } from "next/navigation";
import { AdminHeader, AdminPage, AdminSection, AdminTimeline } from "@/components/admin/AdminContent";
import { AdminSubmitButton } from "@/components/admin/AdminSubmitButton";
import { Alert, EmptyState } from "@/components/feedback";
import { Button, Select, StatusBadge, type StatusBadgeTone } from "@/components/ui";
import {
  AdminUsersApiError,
  changeUserRoleAction,
  changeUserStatusAction,
  getManagedUser,
  type ManagedUserRole,
  type ManagedUserStatus,
} from "@/features/admin-users";
import { getAdminAccess, hasCapability } from "@/lib/auth";

export const metadata: Metadata = { title: "جزئیات کاربر و نقش", robots: { index: false, follow: false } };
export const instant = false;

const errors: Record<string, string> = {
  USER_VERSION_CONFLICT: "اطلاعات این کاربر توسط مدیر دیگری تغییر کرده است؛ صفحه را تازه‌سازی کنید.",
  USER_LAST_ADMIN_CONFLICT: "آخرین مدیر فعال را نمی‌توان غیرفعال یا به نقش پایین‌تر تغییر داد.",
  USER_SELF_CHANGE_FORBIDDEN: "نقش یا وضعیت حساب جاری خودتان را نمی‌توانید تغییر دهید.",
  USER_ROLE_UNCHANGED: "نقش انتخاب‌شده با نقش فعلی کاربر یکسان است.",
  USER_STATUS_UNCHANGED: "وضعیت انتخاب‌شده با وضعیت فعلی کاربر یکسان است.",
  validation: "درخواست معتبر نیست.",
  forbidden: "شما مجوز تغییر نقش یا وضعیت کاربران را ندارید.",
  failed: "عملیات انجام نشد.",
};

const roleLabel: Record<ManagedUserRole, string> = {
  CUSTOMER: "مشتری",
  ADMIN: "مدیر سایت",
  SALES: "کارشناس فروش",
  OPERATOR: "اپراتور محتوا",
};

const statusLabel: Record<ManagedUserStatus, string> = {
  ACTIVE: "فعال",
  DISABLED: "غیرفعال",
  SUSPENDED: "تعلیق‌شده",
};

const statusTone: Record<ManagedUserStatus, StatusBadgeTone> = {
  ACTIVE: "success",
  DISABLED: "neutral",
  SUSPENDED: "warning",
};

export default async function AdminUserDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; success?: string }>;
}) {
  const access = await getAdminAccess();
  if (access.status === 401) redirect("/auth/login");
  if (!access.account || !hasCapability(access.account, "STAFF_MANAGEMENT")) {
    return (
      <AdminPage title="جزئیات کاربر و نقش">
        <Alert variant="danger" title="عدم دسترسی">
          شما اجازه مشاهده و تغییر نقش کاربران را ندارید.
        </Alert>
      </AdminPage>
    );
  }

  const { id } = await params;
  let item;
  try {
    item = await getManagedUser(id);
  } catch (error) {
    if (error instanceof AdminUsersApiError && error.status === 404) notFound();
    throw error;
  }

  const query = await searchParams;
  const isSelf = item.id === access.account.id;
  const isInactive = item.status !== "ACTIVE";
  const isStaff = item.role !== "CUSTOMER";

  const historyEntries = item.roleHistory.map((entry) => ({
    id: entry.id,
    title: `${roleLabel[entry.previousRole]} ← ${roleLabel[entry.nextRole]} (نسخه ${entry.resultingVersion.toLocaleString("fa-IR")})`,
    actor: `توسط ${entry.actor.displayName} (${roleLabel[entry.actor.role]})`,
    time: entry.createdAt,
    timeLabel: new Date(entry.createdAt).toLocaleString("fa-IR"),
  }));

  return (
    <VStack gap={4}>
      <AdminHeader
        eyebrow="مدیریت کاربران"
        title={item.displayName}
        lead="مشاهده اطلاعات، تخصیص یا لغو نقش و بررسی تاریخچه تغییرات دسترسی"
        badge={<StatusBadge label={statusLabel[item.status]} tone={statusTone[item.status]} />}
        actions={
          <HStack gap={2} wrap="wrap">
            {isStaff ? (
              <Button href={`/admin/staff/${item.id}`} variant="secondary">
                تنظیمات استراپی
              </Button>
            ) : null}
            <Button href="/admin/users" variant="ghost">
              بازگشت به فهرست
            </Button>
          </HStack>
        }
      />

      {query.error ? (
        <Alert variant="danger" title={errors[query.error] ?? errors.failed}>
          {query.error === "USER_VERSION_CONFLICT" ? (
            <Button href={`/admin/users/${item.id}`} variant="secondary">
              تازه‌سازی اطلاعات
            </Button>
          ) : null}
        </Alert>
      ) : null}

      {query.success ? (
        <Alert
          variant="success"
          title={
            query.success === "role"
              ? "نقش کاربر به‌روزرسانی شد و نشست‌های فعال قبلی او باطل شدند."
              : "وضعیت کاربر به‌روزرسانی شد و نشست‌های فعال قبلی او باطل شدند."
          }
        />
      ) : null}

      <AdminSection title="مشخصات حساب" id="user-meta">
        <MetadataList>
          <MetadataListItem label="شماره موبایل">
            <span dir="ltr">{item.mobile}</span>
          </MetadataListItem>
          <MetadataListItem label="ایمیل">
            <span dir="ltr">{item.email ?? "ثبت نشده"}</span>
          </MetadataListItem>
          <MetadataListItem label="نام شرکت">{item.companyName ?? "ثبت نشده"}</MetadataListItem>
          <MetadataListItem label="نقش فعلی">{roleLabel[item.role]}</MetadataListItem>
          <MetadataListItem label="آخرین ورود">
            {item.lastLoginAt ? new Date(item.lastLoginAt).toLocaleString("fa-IR") : "بدون ورود"}
          </MetadataListItem>
          <MetadataListItem label="تاریخ ثبت‌نام">
            {new Date(item.createdAt).toLocaleDateString("fa-IR")}
          </MetadataListItem>
          <MetadataListItem label="نسخه">{item.version.toLocaleString("fa-IR")}</MetadataListItem>
        </MetadataList>
        {isInactive ? (
          <Card variant="muted">
            <Text as="p" type="supporting" color="secondary">
              این حساب در وضعیت «{statusLabel[item.status]}» است؛ امکان ورود به سامانه تا زمان فعال‌سازی مجدد مسدود خواهد بود.
            </Text>
          </Card>
        ) : null}
      </AdminSection>

      <Grid columns={{ minWidth: 260 }} gap={4} align="start">
        <AdminSection
          title="تخصیص یا لغو نقش"
          id="user-role"
          hint="با تغییر نقش، تمام نشست‌های فعال کاربر فوراً باطل می‌شوند. انتخاب «مشتری» دسترسی مدیریتی کاربر را لغو می‌کند."
        >
          <form action={changeUserRoleAction.bind(null, item.id)}>
            <VStack gap={3}>
              <input type="hidden" name="expectedVersion" value={item.version} />
              <Select label="نقش کاربر" name="role" defaultValue={item.role} disabled={isSelf}>
                <option value="CUSTOMER">مشتری (بدون دسترسی پنل مدیریت)</option>
                <option value="ADMIN">مدیر سایت — دسترسی کامل</option>
                <option value="SALES">کارشناس فروش — مدیریت استعلام‌ها و پیش‌فاکتور</option>
                <option value="OPERATOR">اپراتور محتوا — مدیریت محتوای سایت</option>
              </Select>
              <AdminSubmitButton pendingText="در حال ذخیره نقش…" disabled={isSelf}>
                ذخیره نقش
              </AdminSubmitButton>
            </VStack>
          </form>
        </AdminSection>

        <AdminSection
          title="وضعیت حساب"
          id="user-status"
          hint="غیرفعال‌کردن حساب مانع ورود مجدد و استفاده از نشست‌های فعلی می‌شود."
        >
          <form action={changeUserStatusAction.bind(null, item.id)}>
            <VStack gap={3}>
              <input type="hidden" name="expectedVersion" value={item.version} />
              <Select
                label="وضعیت حساب"
                name="status"
                defaultValue={item.status === "ACTIVE" ? "ACTIVE" : "DISABLED"}
                disabled={isSelf}
              >
                <option value="ACTIVE">فعال</option>
                <option value="DISABLED">غیرفعال</option>
              </Select>
              <AdminSubmitButton variant="secondary" pendingText="در حال ذخیره وضعیت…" disabled={isSelf}>
                ذخیره وضعیت
              </AdminSubmitButton>
            </VStack>
          </form>
        </AdminSection>
      </Grid>

      <AdminSection title="تاریخچه تغییر نقش" id="user-role-history">
        {historyEntries.length === 0 ? (
          <EmptyState
            title="تغییر نقشی ثبت نشده است."
            description="از زمان راه‌اندازی این بخش، تغییری در نقش این حساب ثبت نشده است."
          />
        ) : (
          <AdminTimeline entries={historyEntries} label="تاریخچه تغییر نقش کاربر" />
        )}
      </AdminSection>

      <Text as="p" type="supporting" color="secondary">
        {isSelf ? "نقش یا وضعیت حساب جاری خودتان را نمی‌توانید تغییر دهید. " : ""}
        حذف دائمی حساب کاربران انجام نمی‌شود.
      </Text>
    </VStack>
  );
}
