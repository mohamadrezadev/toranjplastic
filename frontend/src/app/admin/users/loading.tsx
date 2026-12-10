import { AdminPage } from "@/components/admin/AdminContent";
import { LoadingState } from "@/components/feedback";

export default function UsersLoading() {
  return (
    <AdminPage title="مدیریت کاربران">
      <LoadingState label="در حال دریافت فهرست کاربران…" />
    </AdminPage>
  );
}
