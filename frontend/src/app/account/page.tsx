import type { Metadata } from "next";
import { Card } from "@astryxdesign/core/Card";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Link } from "@astryxdesign/core/Link";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { PortalHeader } from "@/components/account/PortalHeader";
import { Button } from "@/components/ui";
import styles from "@/components/account/PortalPage.module.css";
import { getCustomerInquirySummary } from "@/lib/inquiries";

export const metadata: Metadata = { title: "نمای کلی حساب", robots: { index: false, follow: false } };
export const instant = false;

const quick = [
  ["01", "درخواست‌های من", "/account/inquiries", "فهرست درخواست‌ها، وضعیت فعلی و تاریخچه بررسی را مشاهده کنید."],
  ["02", "درخواست تازه", "/inquiry", "از بین چهار مسیر مصوب، فرم مناسب نیاز خود را انتخاب کنید."],
] as const;

/*
 * Customer overview (OpenSpec change redesign-auth-hybrid-and-dashboard-ux):
 * Astryx header, optional owner-scoped inquiry summary strip (omitted cleanly
 * if unavailable), a brand hero Card with orphan-free line wrap, two
 * stretched-link Cards and a private-data note.
 */
export default async function AccountPage() {
  const summary = await getCustomerInquirySummary().catch(() => null);

  return (
    <VStack as="section" gap={5} className={styles.page}>
      <PortalHeader
        eyebrow="پنل مشتری / نمای کلی"
        title="مدیریت درخواست‌ها، ساده و شفاف"
        lead="از اینجا می‌توانید درخواست جدید ثبت کنید، وضعیت درخواست‌های قبلی را ببینید و تاریخچه هر مورد را دنبال کنید."
      />
      {summary ? (
        <section aria-label="خلاصه وضعیت درخواست‌ها">
          <Grid columns={3} gap={3} className={styles.summaryStrip}>
            <Card elevation="low" className={styles.summaryCard}>
              <HStack hAlign="between" vAlign="center" gap={3}>
                <Text as="span" type="supporting" color="secondary">
                  درخواست‌های باز
                </Text>
                <Text as="span" weight="bold" hasTabularNumbers className={styles.summaryValue}>
                  {summary.open.toLocaleString("fa-IR")}
                </Text>
              </HStack>
            </Card>
            <Card elevation="low" className={styles.summaryCard}>
              <HStack hAlign="between" vAlign="center" gap={3}>
                <Text as="span" type="supporting" color="secondary">
                  پیشنهاد در انتظار پاسخ
                </Text>
                <Text as="span" weight="bold" hasTabularNumbers className={styles.summaryValue}>
                  {summary.quoted.toLocaleString("fa-IR")}
                </Text>
              </HStack>
            </Card>
            <Card elevation="low" className={styles.summaryCard}>
              <HStack hAlign="between" vAlign="center" gap={3}>
                <Text as="span" type="supporting" color="secondary">
                  کل درخواست‌ها
                </Text>
                <Text as="span" weight="bold" hasTabularNumbers className={styles.summaryValue}>
                  {summary.total.toLocaleString("fa-IR")}
                </Text>
              </HStack>
            </Card>
          </Grid>
        </section>
      ) : null}
      <section aria-labelledby="portal-start-title">
        <Card padding={0} elevation="med" className={styles.hero} data-toranj-surface="inverse">
          <VStack gap={2} hAlign="start" className={styles.heroCopy}>
            <Text as="p" type="supporting" weight="bold" color="inherit">
              شروع سریع
            </Text>
            <Heading level={2} id="portal-start-title" color="inherit" className={styles.heroTitle}>
              برای محصول، خدمات تزریق یا مواد اولیه درخواست دارید؟
            </Heading>
            <Text as="p" color="inherit" textWrap="pretty" className={styles.heroText}>
              نوع درخواست را انتخاب کنید و فقط اطلاعاتی را که از آن مطمئن هستید ثبت نمایید.
            </Text>
          </VStack>
          <span className={styles.heroAction}>
            <Button href="/inquiry" variant="secondary">
              ثبت درخواست جدید
            </Button>
          </span>
        </Card>
      </section>
      <Grid columns={2} gap={4} className={styles.quickGrid}>
        {quick.map(([index, title, href, description]) => (
          <Card key={href} elevation="low" className={styles.quickCard}>
            <VStack gap={6} height="100%">
              <HStack gap={3} vAlign="start" hAlign="between" aria-hidden="true">
                <Text as="span" type="supporting" weight="bold" className={styles.quickIndex}>
                  {index}
                </Text>
                <Text as="span" color="secondary">
                  ←
                </Text>
              </HStack>
              <VStack gap={2} hAlign="start">
                <Heading level={2} color="inherit" className={styles.quickTitle}>
                  <Link href={href} color="inherit" type="inherit" className={styles.cardLink}>
                    {title}
                  </Link>
                </Heading>
                <Text as="p" color="secondary">
                  {description}
                </Text>
              </VStack>
            </VStack>
          </Card>
        ))}
      </Grid>
      <Card variant="muted">
        <HStack gap={3} vAlign="center">
          <span className={styles.privacyDot} aria-hidden="true" />
          <Text as="p" type="supporting" color="secondary">
            اطلاعات حساب و درخواست‌ها خصوصی است و فقط در نشست معتبر شما نمایش داده می‌شود.
          </Text>
        </HStack>
      </Card>
    </VStack>
  );
}
