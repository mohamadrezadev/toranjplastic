import type { Metadata } from "next";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { List, ListItem } from "@astryxdesign/core/List";
import { Section } from "@astryxdesign/core/Section";
import { VStack } from "@astryxdesign/core/VStack";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/navigation";
import {
  ArticleFaq,
  CatalogSectionHeading,
  ContentCard,
  ContentGrid,
  ContentTag,
  DetailHero,
  DetailInquiryCard,
  PreservedText,
  contentStyles,
} from "@/components/content";
import { Button } from "@/components/ui";
import { publicContentMetadata } from "@/lib/content-metadata";
import { breadcrumbJsonLd, faqPageJsonLd, serializeJsonLd } from "@/lib/jsonld";
import { MATERIAL_FAMILIES, getMaterialFamilyBySlug } from "@/lib/material-families";
import { listMaterials, type PublicMaterial } from "@/lib/public-content";

type Props = { params: Promise<{ slug: string }> };
export const instant = false;

export function generateStaticParams() {
  return MATERIAL_FAMILIES.map((family) => ({ slug: family.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const family = getMaterialFamilyBySlug((await params).slug);
  if (!family) {
    return { title: "خانواده پلیمری پیدا نشد", robots: { index: false, follow: false } };
  }
  return publicContentMetadata({
    title: family.h1,
    path: `/materials/family/${family.slug}`,
    summary: family.summary,
    metaTitle: family.metaTitle,
    metaDescription: family.metaDescription,
    images: [{ url: family.heroImage, alt: family.h1, width: 1200, height: 675 }],
  });
}

export default async function MaterialFamilyPage({ params }: Props) {
  const family = getMaterialFamilyBySlug((await params).slug);
  if (!family) notFound();

  let publishedBySlug = new Map<string, PublicMaterial>();
  try {
    const result = await listMaterials(1);
    publishedBySlug = new Map(result.items.map((item) => [item.slug, item]));
  } catch {
    // Family pillar page renders cleanly even if the materials API is temporarily unavailable.
  }

  return (
    <main className={contentStyles.main}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(
            breadcrumbJsonLd([
              { name: "خانه", path: "/" },
              { name: "مواد اولیه", path: "/materials" },
              { name: family.name, path: `/materials/family/${family.slug}` },
            ]),
          ),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqPageJsonLd(family.faq)) }}
      />
      <Breadcrumb
        items={[
          { label: "خانه", href: "/" },
          { label: "مواد اولیه", href: "/materials" },
          { label: family.name },
        ]}
      />
      <VStack as="article" gap={0} className={`${contentStyles.section} content-container`}>
        <DetailHero
          eyebrow="خانواده پلیمری"
          title={family.h1}
          summary={family.summary}
          image={{ url: family.heroImage, alt: family.h1, width: 1200, height: 675 }}
          meta={
            <>
              <ContentTag ltr>{family.nameEn}</ContentTag>
              <ContentTag>عرضه استعلامی</ContentTag>
            </>
          }
          action={
            <Button href={`/inquiry/material?family=${encodeURIComponent(family.slug)}`} variant="primary" rel="nofollow">
              ثبت استعلام {family.name}
            </Button>
          }
          note="گرید، رنگ، مقدار و نوع ماده (نو، بازیافتی یا کامپاند) در مرحله استعلام تأیید می‌شود."
        />

        <Section variant="transparent" padding={0} className={contentStyles.catalogSection}>
          <CatalogSectionHeading
            eyebrow="زیرگریدهای استعلامی"
            title={`زیرگریدهای ${family.name}`}
            description="برای مشاهده کاربردها، نکات تزریق و ثبت استعلام هر زیرگرید، صفحه آن را باز کنید."
          />
          <ContentGrid>
            {family.subgrades.map((subgrade) => {
              const live = publishedBySlug.get(subgrade.slug);
              return (
                <ContentCard
                  key={subgrade.slug}
                  title={subgrade.name}
                  summary={live?.summary ?? subgrade.cardText}
                  href={`/materials/${subgrade.slug}`}
                  image={live?.images[0]}
                  titleLevel={3}
                  meta={<ContentTag>{subgrade.status}</ContentTag>}
                />
              );
            })}
          </ContentGrid>
        </Section>

        <VStack gap={0} className={contentStyles.detailContent}>
          <PreservedText title={`معرفی ${family.name}`} body={family.description} />

          {family.applications.length > 0 ? (
            <Section variant="transparent" padding={0} className={contentStyles.catalogSection}>
              <Card elevation="low">
                <VStack gap={3} hAlign="start">
                  <Heading level={2} color="inherit">
                    کاربردهای صنعتی رایج
                  </Heading>
                  <List listStyle="disc" density="compact" edge="flush">
                    {family.applications.map((app) => (
                      <ListItem key={app} align="first-line" label={app} />
                    ))}
                  </List>
                </VStack>
              </Card>
            </Section>
          ) : null}

          <ArticleFaq items={family.faq} />

          <DetailInquiryCard
            eyebrow="استعلام تخصصی تأمین مواد"
            title={`استعلام قیمت و تأمین ${family.name}`}
            description="کاربرد قطعه، گرید یا زیرگرید مدنظر، رنگ و مقدار مورد نیاز را ثبت کنید تا تیم فنی بررسی کند و پیش‌فاکتور رسمی صادر شود."
            actionHref="/inquiry/material"
            actionLabel="ثبت استعلام مواد اولیه"
          />
        </VStack>
      </VStack>
    </main>
  );
}
