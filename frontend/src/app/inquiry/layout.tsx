import type { Metadata } from "next";
import "@fontsource/poppins/700.css";
import "@fontsource/poppins/800.css";
import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { CustomerPortalShell } from "@/components/account/CustomerPortalShell";
import { LoadingState } from "@/components/feedback";
import { getAccountAccess } from "@/lib/auth";
import { logoutAction } from "../auth/actions";

export const metadata: Metadata = { robots: { index: false, follow: false } };
export const instant = false;
async function InquiryGate({ children }: { children: ReactNode }) {
  const access = await getAccountAccess();
  if (access.status === 401) redirect("/auth/login?next=/inquiry");
  if (!access.account) redirect("/auth/login?next=/inquiry");
  return <CustomerPortalShell account={access.account} logoutAction={logoutAction}>{children}</CustomerPortalShell>;
}

export default function InquiryLayout({ children }: { children: ReactNode }) {
  return <Suspense fallback={<LoadingState label="در حال بررسی حساب…" />}><InquiryGate>{children}</InquiryGate></Suspense>;
}
