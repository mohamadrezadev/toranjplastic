import type { Metadata } from "next";
import "@fontsource/poppins/700.css";
import "@fontsource/poppins/800.css";
import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { LoadingState } from "@/components/feedback";
import { Button } from "@/components/ui";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";
import { getAdminAccess } from "@/lib/auth";
import { logoutAction } from "../auth/actions";
import { AuthStatus } from "../auth/AuthFrame";

export const metadata: Metadata = { robots: { index: false, follow: false } };

async function AdminGate({ children }: { children: ReactNode }) {
  const access = await getAdminAccess();
  if (access.status === 401) redirect("/auth/login");
  if (access.status === 403) {
    return (
      <AuthStatus
        title="دسترسی مجاز نیست"
        actions={<form action={logoutAction}><Button type="submit" variant="secondary">خروج</Button></form>}
      >
        این حساب مجوز ورود به پنل مدیریت را ندارد.
      </AuthStatus>
    );
  }
  if (!access.account) {
    return <AuthStatus title="پنل موقتاً در دسترس نیست">لطفاً کمی بعد دوباره تلاش کنید.</AuthStatus>;
  }
  return <AdminPortalShell account={access.account} logoutAction={logoutAction}>{children}</AdminPortalShell>;
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<LoadingState label="در حال بررسی دسترسی…" />}>
      <AdminGate>{children}</AdminGate>
    </Suspense>
  );
}
