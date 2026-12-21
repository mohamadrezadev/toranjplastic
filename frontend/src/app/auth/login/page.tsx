import type { Metadata } from "next";
import { Link } from "@astryxdesign/core/Link";
import { Text } from "@astryxdesign/core/Text";
import { Alert } from "@/components/feedback";
import { AuthFrame, AuthPanel } from "../AuthFrame";
import { redirectIfAuthenticated } from "../session-redirect";
import styles from "../Auth.module.css";
import { LoginForm } from "./LoginForm";
import { OtpLoginForm } from "./OtpLoginForm";

export const metadata: Metadata = { title: "ورود به حساب", robots: { index: false, follow: false } };
export const instant = false;

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; registered?: string; reset?: string; next?: string; mode?: string; sent?: string; mobile?: string }>;
}) {
  const state = await searchParams;
  await redirectIfAuthenticated(state.next);

  const isOtpMode = state.mode === "otp";
  const nextQuery = state.next ? `&next=${encodeURIComponent(state.next)}` : "";
  const registerHref = state.next ? `/auth/register?next=${encodeURIComponent(state.next)}` : "/auth/register";
  const otpHref = `/auth/login?mode=otp${nextQuery}`;
  const passwordHref = state.next ? `/auth/login?next=${encodeURIComponent(state.next)}` : "/auth/login";

  return (
    <AuthFrame mode={isOtpMode ? "otp" : "login"}>
      <AuthPanel
        id="login-title"
        eyebrow={isOtpMode ? "حساب کاربری / ورود سریع" : "حساب کاربری / ورود"}
        title={isOtpMode ? "ورود با کد پیامکی" : "ورود به حساب"}
        intro={isOtpMode ? "بدون نیاز به ثبت‌نام قبلی، با شماره موبایل و کد پیامکی وارد شوید." : "با شماره موبایل و رمز عبور وارد شوید."}
      >
        {state.registered ? <Alert variant="success" title="حساب شما ساخته شد. اکنون وارد شوید." /> : null}
        {state.reset ? <Alert variant="success" title="رمز عبور جدید با موفقیت ثبت شد. اکنون وارد شوید." /> : null}
        {isOtpMode ? (
          <>
            <OtpLoginForm
              sent={state.sent === "1"}
              initialMobile={state.mobile}
              initialError={state.error}
              next={state.next}
            />
            <nav aria-label="گزینه‌های ورود" className={styles.formLinks}>
              {state.sent === "1" ? (
                <Link href={otpHref} hasUnderline className={styles.formLink}>
                  تغییر شماره یا ارسال مجدد کد
                </Link>
              ) : null}
              <Link href={passwordHref} hasUnderline className={styles.formLink}>
                ورود با رمز عبور
              </Link>
              <Link href={registerHref} hasUnderline className={styles.formLink}>
                ثبت‌نام کنید
              </Link>
            </nav>
          </>
        ) : (
          <>
            <LoginForm initialError={state.error} next={state.next} />
            <nav aria-label="گزینه‌های ورود" className={styles.formLinks}>
              <Link href={otpHref} hasUnderline className={styles.formLink}>
                ورود سریع با کد پیامکی (بدون ثبت‌نام)
              </Link>
              <Link href="/auth/forgot-password" hasUnderline className={styles.formLink}>
                فراموشی رمز عبور؟
              </Link>
            </nav>
            <Text as="p" color="secondary" className={styles.formLinks}>
              <span>حساب ندارید؟</span>
              <Link href={registerHref} hasUnderline className={styles.formLink}>
                ثبت‌نام کنید
              </Link>
            </Text>
          </>
        )}
      </AuthPanel>
    </AuthFrame>
  );
}
