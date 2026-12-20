import type { Metadata } from "next";
import { Card } from "@astryxdesign/core/Card";
import { Grid } from "@astryxdesign/core/Grid";
import { HStack } from "@astryxdesign/core/HStack";
import { Link } from "@astryxdesign/core/Link";
import { Table, TableBody, TableCell, TableHeader, TableHeaderCell, TableRow } from "@astryxdesign/core/Table";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { redirect } from "next/navigation";
import { AdminPage, AdminPagination, AdminRowLink } from "@/components/admin/AdminContent";
import { Alert, EmptyState } from "@/components/feedback";
import { Button, DirectionalData, Input, Select, StatusBadge, type StatusBadgeTone } from "@/components/ui";
import {
  listManagedUsers,
  type ManagedUserRole,
  type ManagedUserStatus,
} from "@/features/admin-users";
import { getAdminAccess, hasCapability } from "@/lib/auth";
import styles from "./Users.module.css";

export const metadata: Metadata = { title: "مدیریت کاربران", robots: { index: false, follow: false } };
export const instant = false;

const roles: ManagedUserRole[] = ["CUSTOMER", "ADMIN", "SALES", "OPERATOR"];
const statuses: ManagedUserStatus[] = ["ACTIVE", "DISABLED", "SUSPENDED"];

const roleLabel: Record<ManagedUserRole, string> = {
  CUSTOMER: "مشتری",
  ADMIN: "مدیر",
  SALES: "فروش",
  OPERATOR: "اپراتور محتوا",
};

const roleTone: Record<ManagedUserRole, StatusBadgeTone> = {
  CUSTOMER: "info",
  ADMIN: "success",
  SALES: "warning",
  OPERATOR: "neutral",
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

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string; role?: string; status?: string }>;
}) {
  const access = await getAdminAccess();
  if (access.status === 401) redirect("/auth/login");
  if (!access.account || !hasCapability(access.account, "STAFF_MANAGEMENT")) {
    return (
      <AdminPage title="مدیریت کاربران">
        <Alert variant="danger" title="عدم دسترسی">
          شما اجازه مشاهده و مدیریت کاربران را ندارید.
        </Alert>
      </AdminPage>
    );
  }

  const params = await searchParams;
  const page = Math.max(1, Number(params.page ?? 1) || 1);
  const q = params.q?.trim() || undefined;
  const role = roles.includes(params.role as ManagedUserRole)
    ? (params.role as ManagedUserRole)
    : undefined;
  const status = statuses.includes(params.status as ManagedUserStatus)
    ? (params.status as ManagedUserStatus)
    : undefined;

  const result = await listManagedUsers({ q, role, status, page });
  const filterSuffix = `${q ? `&q=${encodeURIComponent(q)}` : ""}${role ? `&role=${role}` : ""}${status ? `&status=${status}` : ""}`;
  const hasFilters = Boolean(q || role || status);

  return (
    <AdminPage
      title="مدیریت کاربران"
      subtitle={`${result.total.toLocaleString("fa-IR")} کاربر ثبت‌نام‌شده`}
      actions={<Button href="/admin/staff" variant="secondary">کاربران سازمانی</Button>}
    >
      <form aria-label="جست‌وجو و فیلتر کاربران">
        <Grid columns={{ minWidth: 170 }} gap={3} align="end">
          <Input
            label="جست‌وجو (نام، موبایل، شرکت یا ایمیل)"
            name="q"
            defaultValue={q ?? ""}
            placeholder="مثال: 0912 یا نام"
          />
          <Select label="نقش" name="role" defaultValue={role ?? ""}>
            <option value="">همه نقش‌ها</option>
            {roles.map((item) => (
              <option key={item} value={item}>
                {roleLabel[item]}
              </option>
            ))}
          </Select>
          <Select label="وضعیت" name="status" defaultValue={status ?? ""}>
            <option value="">همه وضعیت‌ها</option>
            {statuses.map((item) => (
              <option key={item} value={item}>
                {statusLabel[item]}
              </option>
            ))}
          </Select>
          <HStack gap={2} wrap="wrap">
            <Button type="submit" variant="secondary">
              جست‌وجو و اعمال
            </Button>
            {hasFilters ? (
              <Button href="/admin/users" variant="ghost">
                پاک‌کردن
              </Button>
            ) : null}
          </HStack>
        </Grid>
      </form>

      {result.items.length === 0 ? (
        <EmptyState
          title="کاربری با این مشخصات پیدا نشد."
          description={hasFilters ? "عبارت جست‌وجو یا فیلترها را تغییر دهید." : "هنوز کاربری در سامانه ثبت نشده است."}
          action={hasFilters ? { label: "نمایش همه کاربران", href: "/admin/users" } : undefined}
        />
      ) : (
        <>
          <div className={styles.desktopTable}>
            <Table aria-label="فهرست کاربران ثبت‌نام‌شده" dividers="rows" density="compact" hasHover>
              <colgroup>
                <col style={{ width: "16%" }} />
                <col style={{ width: "15%" }} />
                <col style={{ width: "18%" }} />
                <col style={{ width: "13%" }} />
                <col style={{ width: "10%" }} />
                <col style={{ width: "13%" }} />
                <col style={{ width: "15%" }} />
              </colgroup>
              <TableHeader>
                <TableRow>
                  <TableHeaderCell>نام</TableHeaderCell>
                  <TableHeaderCell>شماره موبایل</TableHeaderCell>
                  <TableHeaderCell>شرکت / ایمیل</TableHeaderCell>
                  <TableHeaderCell>نقش</TableHeaderCell>
                  <TableHeaderCell>وضعیت</TableHeaderCell>
                  <TableHeaderCell>به‌روزرسانی</TableHeaderCell>
                  <TableHeaderCell>عملیات</TableHeaderCell>
                </TableRow>
              </TableHeader>
              <TableBody>
                {result.items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <AdminRowLink href={`/admin/users/${item.id}`}>{item.displayName}</AdminRowLink>
                    </TableCell>
                    <TableCell>
                      <DirectionalData className={styles.nowrapText}>{item.mobile}</DirectionalData>
                    </TableCell>
                    <TableCell>
                      {item.companyName ? (
                        <Text as="span" type="supporting" color="secondary" className={styles.wrapText}>
                          {item.companyName}
                        </Text>
                      ) : item.email ? (
                        <Text as="span" type="supporting" color="secondary">
                          <DirectionalData className={styles.wrapText}>{item.email}</DirectionalData>
                        </Text>
                      ) : (
                        "—"
                      )}
                    </TableCell>
                    <TableCell>
                      <StatusBadge label={roleLabel[item.role]} tone={roleTone[item.role]} />
                    </TableCell>
                    <TableCell>
                      <StatusBadge label={statusLabel[item.status]} tone={statusTone[item.status]} />
                    </TableCell>
                    <TableCell><DirectionalData className={styles.nowrapText}>{new Date(item.updatedAt).toLocaleDateString("fa-IR")}</DirectionalData></TableCell>
                    <TableCell>
                      <Button href={`/admin/users/${item.id}`} variant="secondary" wrapLabel>
                        مدیریت نقش
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className={styles.cards} role="list" aria-label="فهرست کاربران (کارت)">
            {result.items.map((item) => (
              <Card key={item.id} variant="muted" role="listitem">
                <VStack gap={2}>
                  <HStack gap={2} hAlign="between" vAlign="center" wrap="wrap">
                    <Link href={`/admin/users/${item.id}`}>{item.displayName}</Link>
                    <HStack gap={2} wrap="wrap">
                      <StatusBadge label={roleLabel[item.role]} tone={roleTone[item.role]} />
                      <StatusBadge label={statusLabel[item.status]} tone={statusTone[item.status]} />
                    </HStack>
                  </HStack>
                  <VStack gap={1}>
                    <Text as="span" type="supporting" color="secondary">
                      <DirectionalData>{item.mobile}</DirectionalData>
                    </Text>
                    {item.companyName ? (
                      <Text as="span" type="supporting" color="secondary" className={styles.wrapText}>
                        {item.companyName}
                      </Text>
                    ) : item.email ? (
                      <Text as="span" type="supporting" color="secondary">
                        <DirectionalData className={styles.wrapText}>{item.email}</DirectionalData>
                      </Text>
                    ) : null}
                  </VStack>
                  <HStack hAlign="end">
                    <Button href={`/admin/users/${item.id}`} variant="secondary">
                      مدیریت نقش
                    </Button>
                  </HStack>
                </VStack>
              </Card>
            ))}
          </div>
        </>
      )}

      {result.pageCount > 1 ? (
        <AdminPagination
          basePath="/admin/users"
          page={page}
          totalPages={result.pageCount}
          query={filterSuffix}
        />
      ) : null}
    </AdminPage>
  );
}
