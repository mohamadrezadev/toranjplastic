import type { Metadata } from "next";
import { Link } from "@astryxdesign/core/Link";
import { Text } from "@astryxdesign/core/Text";
import { Alert } from "@/components/feedback";
import { AuthFrame, AuthPanel } from "../AuthFrame";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "ورود به حساب", robots: { index: false, follow: false } };
export const instant = false;

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string; registered?: string; reset?: string; next?: string }> }) {
  const state = await searchParams;
  const registerHref = state.next ? `/auth/register?next=${encodeURIComponent(state.next)}` : "/auth/register";
  return <AuthFrame>
    <AuthPanel id="login-title" eyebrow="حساب کاربری / ورود" title="ورود به حساب" intro="با شماره موبایل و رمز عبور وارد شوید.">
      {state.registered ? <Alert variant="success" title="حساب شما ساخته شد. اکنون وارد شوید." /> : null}
      {state.reset ? <Alert variant="success" title="رمز عبور جدید با موفقیت ثبت شد. اکنون وارد شوید." /> : null}
      <LoginForm initialError={state.error} next={state.next} />
      <Text as="p" color="secondary"><Link href="/auth/forgot-password" hasUnderline>فراموشی رمز عبور؟</Link></Text>
      <Text as="p" color="secondary">حساب ندارید؟ <Link href={registerHref} hasUnderline>ثبت‌نام کنید</Link></Text>
    </AuthPanel>
  </AuthFrame>;
}
