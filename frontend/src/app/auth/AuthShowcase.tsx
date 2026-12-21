import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Link } from "@astryxdesign/core/Link";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { AuthShowcaseVisual } from "./AuthShowcaseVisual";
import styles from "./Auth.module.css";

export type AuthMode = "login" | "otp" | "register" | "forgot" | "reset" | "profile";

const SHOWCASE_COPY: Record<AuthMode, { title: string; lead: string }> = {
  login: {
    title: "از آشنایی تا پیگیری، همراه مسیر شما.",
    lead: "ثبت استعلام، دریافت پیش‌فاکتور رسمی PDF و پیگیری شفاف سفارش‌ها در یک پنل یکپارچه و امن.",
  },
  otp: {
    title: "ورود سریع و امن بدون نیاز به رمز.",
    lead: "کد یک‌بارمصرف فقط چند ثانیه بعد پیامک می‌شود و مستقیم به درخواست‌هایتان وصل می‌شوید.",
  },
  register: {
    title: "شروع همکاری سریع با ترنج پلاستیک.",
    lead: "پس از ساخت حساب می‌توانید استعلام محصول، خدمات تزریق یا مواد اولیه ثبت و پیگیری کنید.",
  },
  forgot: {
    title: "دسترسی دوباره در چند ثانیه.",
    lead: "لینک بازیابی یک‌بارمصرف و امن است و هیچ اطلاعات حساسی ذخیره یا نمایش داده نمی‌شود.",
  },
  reset: {
    title: "تنظیم رمز عبور تازه و بازگشت امن.",
    lead: "پس از ثبت رمز جدید، نشست‌های قبلی ایمن می‌شوند و می‌توانید بلافاصله وارد حساب شوید.",
  },
  profile: {
    title: "تکمیل مشخصات برای پیگیری دقیق‌تر.",
    lead: "نام و اطلاعات تماس شما کمک می‌کند کارشناس فروش ترنج پاسخ استعلام را سریع‌تر پیگیری کند.",
  },
};

export function AuthShowcase({ mode = "login" }: { mode?: AuthMode }) {
  const copy = SHOWCASE_COPY[mode];

  return (
    <aside className={styles.showcase} aria-label="معرفی ترنج پلاستیک">
      <HStack as="header" hAlign="between" vAlign="center" gap={3} className={styles.brandTop}>
        <Link className={styles.backLink} href="/" color="inherit" type="inherit">
          بازگشت به صفحهٔ اصلی <span aria-hidden="true">↖</span>
        </Link>
        <Link
          className={styles.brand}
          href="/"
          color="inherit"
          type="inherit"
          aria-label="ترنج پلاستیک — صفحه اصلی"
        >
          <span className={styles.wordmark} dir="ltr" aria-hidden="true">
            <span>T</span>
            <span className={styles.wordmarkIcon} />
            <span>ranj</span>
          </span>
        </Link>
      </HStack>

      <AuthShowcaseVisual />

      <VStack as="footer" gap={1.5} hAlign="start" className={styles.copyBottom}>
        <Heading level={2} color="inherit" className={styles.showcaseTitle}>
          {copy.title}
        </Heading>
        <Text as="p" color="inherit" className={styles.showcaseLead}>
          {copy.lead}
        </Text>
      </VStack>
    </aside>
  );
}
