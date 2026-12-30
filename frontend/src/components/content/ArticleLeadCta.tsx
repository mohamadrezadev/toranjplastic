"use client";

import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { Button, DirectionalData } from "@/components/ui";
import { trackUmamiEvent } from "@/lib/analytics";
import styles from "./Content.module.css";

const SALES_PHONES = ["09132075925", "09122009515"] as const;

interface ArticleLeadCtaProps {
  slug: string;
  placement: "mid" | "end";
  categorySlug?: string | null;
}

function resolveInquiryTarget(categorySlug?: string | null): { href: string; label: string } {
  if (categorySlug === "polymer-materials") {
    return { href: "/inquiry/material", label: "ثبت استعلام مواد اولیه" };
  }
  if (categorySlug === "tech-production" || categorySlug === "mold-design") {
    return { href: "/inquiry/injection", label: "ثبت استعلام تزریق پلاستیک" };
  }
  return { href: "/inquiry", label: "ثبت استعلام آنلاین" };
}

export function ArticleLeadCta({ slug, placement, categorySlug }: ArticleLeadCtaProps) {
  const isMid = placement === "mid";
  const headingId = `article-cta-${placement}-title`;
  const inquiryTarget = resolveInquiryTarget(categorySlug);

  return (
    <section className={styles.inquirySection} aria-labelledby={headingId}>
      <Card elevation="low" className={styles.inquiryCard}>
        <VStack gap={4} hAlign="start">
          <VStack gap={2} hAlign="start">
            <Text type="supporting" size="xsm" weight="bold" color="accent">
              مشاوره و ثبت استعلام
            </Text>
            <Heading level={2} id={headingId} color="inherit" className={styles.title}>
              {isMid ? "نیاز به استعلام تولید یا مشاوره فنی دارید؟" : "آماده بررسی سفارش و استعلام پروژه شما هستیم"}
            </Heading>
            <Text as="p" color="secondary" className={styles.inquiryLead}>
              مشخصات قطعه، متریال یا تیراژ مورد نیاز خود را در فرم استعلام ثبت کنید یا مستقیماً با واحد فروش تماس بگیرید.
            </Text>
          </VStack>
          <HStack gap={3} wrap="wrap" vAlign="center">
            <Button
              href={inquiryTarget.href}
              variant="primary"
              rel="nofollow"
              wrapLabel
              onClick={() => trackUmamiEvent("article_cta_inquiry_click", { placement, slug })}
            >
              {inquiryTarget.label}
            </Button>
            {SALES_PHONES.map((phone) => (
              <Button
                key={phone}
                href={`tel:${phone}`}
                variant="secondary"
                wrapLabel
                onClick={() => trackUmamiEvent("article_cta_phone_click", { placement, slug })}
              >
                تماس با فروش: <DirectionalData>{phone}</DirectionalData>
              </Button>
            ))}
            <Button
              href="https://wa.me/989132075925"
              variant="secondary"
              wrapLabel
              onClick={() => trackUmamiEvent("article_cta_whatsapp_click", { placement, slug })}
            >
              ارسال پیام در واتساپ
            </Button>
          </HStack>
        </VStack>
      </Card>
    </section>
  );
}
