import type { Metadata } from "next";
import { Link } from "@astryxdesign/core/Link";
import { Text } from "@astryxdesign/core/Text";
import { Alert } from "@/components/feedback";
import { Button, Input } from "@/components/ui";
import { forgotPasswordSmsAction, resetPasswordSmsAction } from "../actions";
import { AuthFrame, AuthPanel } from "../AuthFrame";
import styles from "../Auth.module.css";

export const metadata: Metadata = { title: "بازیابی رمز عبور", robots: { index: false, follow: false } };
export const instant = false;

const errorMessages: Record<string, string> = {
  mobile: "لطفاً شماره موبایل معتبر وارد کنید.",
  rate_limit: "تعداد درخواست‌ها بیش از حد مجاز است. چند دقیقه بعد دوباره تلاش کنید.",
  request_failed: "درخواست بازیابی با خطا مواجه شد.",
  invalid_otp: "کد تایید یا شماره موبایل معتبر نیست یا منقضی شده است.",
};

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ sent?: string; mobile?: string; error?: string }>;
}) {
  const state = await searchParams;
  const mobile = state.mobile ?? "";
  const showOtpStep = state.sent === "1" && Boolean(mobile);

  return (
    <AuthFrame>
      <AuthPanel
        id="forgot-password-title"
        eyebrow="حساب کاربری / بازیابی رمز"
        title="بازیابی رمز عبور"
        intro="شماره موبایل ثبت‌شده خود را وارد کنید تا کد تایید پیامکی برای تنظیم رمز جدید ارسال شود."
      >
        {state.error && errorMessages[state.error] ? (
          <Alert variant="danger" title={errorMessages[state.error]} />
        ) : null}

        {showOtpStep ? (
          <>
            {!state.error ? (
              <Alert
                variant="success"
                title="اگر حساب فعالی با این شماره ثبت شده باشد، کد تایید ۶ رقمی ارسال شد."
              />
            ) : null}
            <form action={resetPasswordSmsAction} className={styles.form}>
              <Input
                label="شماره موبایل"
                name="mobile"
                inputMode="tel"
                dir="ltr"
                required
                maxLength={32}
                defaultValue={mobile}
              />
              <Input
                label="کد تایید ۶ رقمی"
                name="otp"
                inputMode="numeric"
                autoComplete="one-time-code"
                dir="ltr"
                required
                minLength={6}
                maxLength={6}
              />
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
                تایید کد و ثبت رمز جدید
              </Button>
            </form>
          </>
        ) : (
          <form action={forgotPasswordSmsAction} className={styles.form}>
            <Input
              label="شماره موبایل"
              name="mobile"
              inputMode="tel"
              autoComplete="tel"
              dir="ltr"
              required
              maxLength={32}
              defaultValue={mobile}
            />
            <Button type="submit" className={styles.submit}>
              ارسال کد تایید پیامکی
            </Button>
          </form>
        )}

        <Text as="p" type="supporting" color="secondary">
          در صورت عدم دسترسی به پیامک یا نیاز به بازیابی سازمانی، می‌توانید از تیم پشتیبانی ترنج‌پلاستیک لینک یک‌بارمصرف بازیابی رمز دریافت کنید.
        </Text>
        <Text as="p" color="secondary">
          <Link href="/auth/login" hasUnderline>
            بازگشت به صفحه ورود
          </Link>
        </Text>
      </AuthPanel>
    </AuthFrame>
  );
}
