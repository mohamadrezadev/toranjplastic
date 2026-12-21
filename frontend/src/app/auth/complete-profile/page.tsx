import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAccountAccess } from "@/lib/auth";
import { AuthFrame, AuthPanel } from "../AuthFrame";
import { CompleteProfileForm } from "./CompleteProfileForm";

export const metadata: Metadata = { title: "تکمیل اطلاعات حساب", robots: { index: false, follow: false } };
export const instant = false;

export default async function CompleteProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const state = await searchParams;
  const access = await getAccountAccess();
  if (access.status === 401 || !access.account) {
    redirect(`/auth/login?mode=otp${state.next ? `&next=${encodeURIComponent(state.next)}` : ""}`);
  }

  return (
    <AuthFrame mode="profile">
      <AuthPanel
        id="complete-profile-title"
        eyebrow="حساب کاربری / تکمیل اطلاعات"
        title="تکمیل اطلاعات حساب"
        intro="برای پیگیری بهتر درخواست‌ها، لطفاً نام خود را وارد کنید."
      >
        <CompleteProfileForm
          initialDisplayName={access.account.displayName}
          initialCompanyName={access.account.companyName ?? ""}
          initialEmail={access.account.email ?? ""}
          initialError={state.error}
          next={state.next}
        />
      </AuthPanel>
    </AuthFrame>
  );
}
