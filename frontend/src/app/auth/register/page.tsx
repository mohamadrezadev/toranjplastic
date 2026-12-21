import type { Metadata } from "next";
import { Link } from "@astryxdesign/core/Link";
import { Text } from "@astryxdesign/core/Text";
import { Alert } from "@/components/feedback";
import { Button, Input } from "@/components/ui";
import { registerAction } from "../actions";
import { AuthForm } from "../AuthForm";
import { AuthFrame, AuthPanel } from "../AuthFrame";
import { redirectIfAuthenticated } from "../session-redirect";
import styles from "../Auth.module.css";

export const metadata: Metadata = { title: "ثبت‌نام", robots: { index: false, follow: false } };
export const instant = false;

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ error?: string; next?: string }> }) {
  const state = await searchParams;
  await redirectIfAuthenticated(state.next);

  const loginHref = state.next ? `/auth/login?next=${encodeURIComponent(state.next)}` : "/auth/login";
  return (
    <AuthFrame mode="register">
      <AuthPanel id="register-title" eyebrow="حساب کاربری / ثبت‌نام" title="ایجاد حساب مشتری" intro="نقش حساب جدید به‌صورت پیش‌فرض مشتری است.">
        {state.error ? <Alert variant="danger" title="امکان ایجاد حساب با اطلاعات واردشده وجود ندارد." /> : null}
        <AuthForm action={registerAction} className={styles.form}>
          <input type="hidden" name="next" value={state.next ?? ""} />
          <Input label="نام نمایشی" name="displayName" autoComplete="name" required minLength={2} maxLength={80} />
          <Input label="شماره موبایل" name="mobile" inputMode="tel" autoComplete="tel" dir="ltr" required maxLength={32} />
          <Input label="رمز عبور" helpText="حداقل ۱۰ نویسه" name="password" type="password" autoComplete="new-password" required minLength={10} maxLength={128} />
          <Input label="ایمیل (اختیاری)" name="email" type="email" autoComplete="email" dir="ltr" maxLength={254} />
          <Input label="نام شرکت (اختیاری)" name="companyName" autoComplete="organization" maxLength={120} />
          <Button type="submit" className={styles.submit}>ایجاد حساب</Button>
        </AuthForm>
        <Text as="p" color="secondary" className={styles.formLinks}>
          <span>قبلاً ثبت‌نام کرده‌اید؟</span>
          <Link href={loginHref} hasUnderline className={styles.formLink}>وارد شوید</Link>
        </Text>
      </AuthPanel>
    </AuthFrame>
  );
}
