import type { Metadata } from "next";
import { Link } from "@astryxdesign/core/Link";
import { Alert } from "@/components/feedback";
import { Button, Input } from "@/components/ui";
import { resetPasswordTokenAction } from "../actions";
import { AuthForm } from "../AuthForm";
import { AuthFrame, AuthPanel } from "../AuthFrame";
import styles from "../Auth.module.css";

export const metadata: Metadata = { title: "تنظیم رمز عبور جدید", robots: { index: false, follow: false } };
export const instant = false;

const errorMessages: Record<string, string> = {
  missing_token: "لینک بازیابی رمز عبور کامل نیست.",
  invalid_token: "لینک بازیابی رمز عبور معتبر نیست یا منقضی شده است.",
  rate_limit: "تعداد تلاش‌ها بیش از حد مجاز است. کمی بعد دوباره تلاش کنید.",
};

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; error?: string }>;
}) {
  const state = await searchParams;
  const token = state.token?.trim() ?? "";

  return (
    <AuthFrame mode="reset">
      <AuthPanel
        id="reset-password-title"
        eyebrow="حساب کاربری / رمز جدید"
        title="تنظیم رمز عبور جدید"
        intro="رمز عبور جدید خود را با حداقل ۱۰ کاراکتر وارد کنید. این لینک فقط یک بار قابل استفاده است."
      >
        {state.error && errorMessages[state.error] ? (
          <Alert variant="danger" title={errorMessages[state.error]} />
        ) : null}

        {token ? (
          <AuthForm action={resetPasswordTokenAction} className={styles.form}>
            <input type="hidden" name="token" value={token} />
            <Input
              label="رمز عبور جدید (حداقل ۱۰ کاراکتر)"
              name="newPassword"
              type="password"
              autoComplete="new-password"
              required
              minLength={10}
              maxLength={128}
            />
            <Button type="submit" className={styles.submit}>
              ثبت رمز عبور جدید
            </Button>
          </AuthForm>
        ) : (
          <Alert
            variant="danger"
            title="لینک بازیابی رمز عبور نامعتبر یا ناقص است. لطفاً لینک جدیدی از مدیر سیستم درخواست کنید."
          />
        )}

        <nav aria-label="گزینه‌های بازگشت" className={styles.formLinks}>
          <Link href="/auth/login" hasUnderline className={styles.formLink}>
            بازگشت به صفحه ورود
          </Link>
        </nav>
      </AuthPanel>
    </AuthFrame>
  );
}
