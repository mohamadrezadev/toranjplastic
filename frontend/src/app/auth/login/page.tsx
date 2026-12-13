import type { Metadata } from "next";
import { Link } from "@astryxdesign/core/Link";
import { Text } from "@astryxdesign/core/Text";
import { Alert } from "@/components/feedback";
import { AuthFrame, AuthPanel } from "../AuthFrame";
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
  const isOtpMode = state.mode === "otp";
  const nextQuery = state.next ? `&next=${encodeURIComponent(state.next)}` : "";
  const registerHref = state.next ? `/auth/register?next=${encodeURIComponent(state.next)}` : "/auth/register";
  const otpHref = `/auth/login?mode=otp${nextQuery}`;
  const passwordHref = state.next ? `/auth/login?next=${encodeURIComponent(state.next)}` : "/auth/login";

  return (
    <AuthFrame>
      <AuthPanel
        id="login-title"
        eyebrow="حساب کاربری / ورود"
        title="ورود به حساب"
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
            {state.sent === "1" ? (
              <Text as="p" color="secondary">
                <Link href={otpHref} hasUnderline>تغییر شماره یا ارسال مجدد کد</Link>
              </Text>
            ) : null}
            <Text as="p" color="secondary">
              <Link href={passwordHref} hasUnderline>ورود با رمز عبور</Link>
            </Text>
          </>
        ) : (
          <>
            <LoginForm initialError={state.error} next={state.next} />
            <Text as="p" color="secondary">
              <Link href={otpHref} hasUnderline>ورود سریع با کد پیامکی (بدون ثبت‌نام)</Link>
            </Text>
            <Text as="p" color="secondary">
              <Link href="/auth/forgot-password" hasUnderline>فراموشی رمز عبور؟</Link>
            </Text>
          </>
        )}
        <Text as="p" color="secondary">
          حساب ندارید؟ <Link href={registerHref} hasUnderline>ثبت‌نام کنید</Link>
        </Text>
      </AuthPanel>
    </AuthFrame>
  );
}
