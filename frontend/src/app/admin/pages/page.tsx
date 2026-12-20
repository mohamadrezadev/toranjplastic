import type { Metadata } from "next";
import { AdminContentRow, AdminListPage, AdminSearchFilter, AdminStatusFilter } from "@/components/admin/AdminContent";
import { listManagedPages, type ContentStatus } from "@/features/admin-content/managed-page";

export const metadata: Metadata = { title: "صفحات ثابت", robots: { index: false, follow: false } };
export const instant = false;

const statuses: ContentStatus[] = ["DRAFT", "PUBLISHED", "ARCHIVED"];

function isContentStatus(value: string | undefined): value is ContentStatus {
  return value !== undefined && (statuses as string[]).includes(value);
}

export default async function AdminManagedPagesPage({ searchParams }: { searchParams: Promise<{ page?: string; status?: string; q?: string }> }) {
  const params = await searchParams;
  const page = Number(params.page ?? "1") || 1;
  const status = isContentStatus(params.status) ? params.status : undefined;
  const q = params.q?.trim() || undefined;
  const result = await listManagedPages({ page, status, q });
  const query = `${status ? `&status=${status}` : ""}${q ? `&q=${encodeURIComponent(q)}` : ""}`;

  return (
    <AdminListPage
      title="صفحات ثابت"
      total={result.pageInfo.total}
      createHref="/admin/pages/new"
      createLabel="صفحه جدید"
      emptyTitle="هیچ صفحه‌ای با این فیلتر یافت نشد."
      headers={["عنوان", "اسلاگ", "وضعیت", "به‌روزرسانی", "عملیات"]}
      columnWidths={["32%", "23%", "16%", "15%", "14%"]}
      filters={<>
        <AdminSearchFilter value={q} />
        <AdminStatusFilter value={status} />
      </>}
      rows={result.items.map((item) => (
        <AdminContentRow key={item.id} href={`/admin/pages/${item.id}`} name={item.title} slug={item.slug} status={item.status} updatedAt={item.updatedAt} />
      ))}
      pagination={{ basePath: "/admin/pages", page, totalPages: result.pageInfo.totalPages, query }}
    />
  );
}
