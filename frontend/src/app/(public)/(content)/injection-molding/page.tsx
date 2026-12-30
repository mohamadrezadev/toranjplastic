import { Card } from "@astryxdesign/core/Card";
import { Center } from "@astryxdesign/core/Center";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Link, LinkProvider } from "@astryxdesign/core/Link";
import { Section } from "@astryxdesign/core/Section";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { Breadcrumb } from "@/components/navigation";
import { EmptyState } from "@/components/feedback";
import { ArticleFaq, CatalogLandingHero, CatalogSectionHeading, ContentCard, ContentGrid, Pagination, PublicSearchBar, TrackedCatalogButton, contentStyles, landingStyles } from "@/components/content";
import { Button } from "@/components/ui";
import { INJECTION_CAPABILITY_KPIS, INJECTION_CAPABILITY_NOTE, INJECTION_HUB_FAQ, INJECTION_PRICING_GUIDES } from "@/lib/injection-molding-landing";
import { breadcrumbJsonLd, faqPageJsonLd, serializeJsonLd } from "@/lib/jsonld";
import { getOptionalManagedPage, listServices, parsePageNumber, parseSearchQuery } from "@/lib/public-content";
import { publicCollectionMetadata } from "@/lib/content-metadata";

const pageTitle = "خدمات تزریق پلاستیک اجرتی و کارمزدی";
const description = "تزریق پلاستیک اجرتی و کارمزدی با قالب مشتری در کهریزک (۸۰ تا ۴۵۰ تن، ۵ تا ۱۵۰۰ گرم)؛ بررسی اجرت هر ضرب، امکان تأمین مواد اولیه و صدور پیش‌فاکتور رسمی.";
export const instant = false;

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ page?: string | string[]; q?: string | string[] }> }) {
  const resolved = await searchParams;
  const page = parsePageNumber(resolved.page);
  const q = parseSearchQuery(resolved.q);
  const noindex = Boolean(q);
  const canonicalPath = !noindex && page > 1 ? `/injection-molding?page=${page}` : "/injection-molding";
  return publicCollectionMetadata(pageTitle, description, canonicalPath, noindex);
}

/*
 * Injection-service collection (OpenSpec change rebuild-ui-with-astryx,
 * task 5.3; extended by optimize-seo-landing-pages). Astryx VStack carries
 * the page frame and Center the honest empty state. Only verified contract
 * molding capabilities (Kahrizak, 80-450 ton, 5-1500 g, customer mold, no
 * mold-making) are shown; no unverified prices or lead times are invented.
 */
export default async function ServicesPage({ searchParams }: { searchParams: Promise<{ page?: string | string[]; q?: string | string[] }> }) {
  const resolvedParams = await searchParams;
  const page = parsePageNumber(resolvedParams.page);
  const q = parseSearchQuery(resolvedParams.q);
  const [result, bannerPage] = await Promise.all([
    q ? listServices(page, q) : listServices(page),
    getOptionalManagedPage("injection-molding"),
  ]);
  const bannerImage = bannerPage?.images[0];
  return (
    <main className={contentStyles.main}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(breadcrumbJsonLd([{ name: "خانه", path: "/" }, { name: "تزریق پلاستیک", path: "/injection-molding" }])),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqPageJsonLd([...INJECTION_HUB_FAQ])) }}
      />
      <Breadcrumb items={[{ label: "خانه", href: "/" }, { label: "تزریق پلاستیک" }]} />
      <VStack as="section" gap={0} className={`${contentStyles.section} content-container`}>
        <CatalogLandingHero
          eyebrow="خدمات صنعتی"
          title={bannerPage?.title ?? pageTitle}
          description={bannerPage?.summary ?? "تزریق پلاستیک کارمزدی با قالب مشتری در کهریزک با دستگاه‌های ۸۰ تا ۴۵۰ تن؛ تولید با مواد ارسالی شما یا تأمین مواد توسط ترنج و صدور پیش‌فاکتور رسمی."}
          imageSrc={bannerImage?.url ?? "/branding/banners/injection-services.webp"}
          mobileImageSrc={bannerImage?.url}
          imageAlt={bannerImage?.alt ?? "معرفی خدمات تزریق پلاستیک اجرتی و کارمزدی ترنج"}
          stamp={null}
          actions={<>
            <LinkProvider component="a">
              <Button href="#service-catalog" variant="primary">مشاهده خدمات</Button>
            </LinkProvider>
            <TrackedCatalogButton
              href="/inquiry/injection"
              variant="secondary"
              rel="nofollow"
              eventName="catalog_cta_inquiry_click"
              page="injection-molding"
              placement="hero"
            >
              ثبت درخواست خدمات تزریق پلاستیک
            </TrackedCatalogButton>
          </>}
        />
        <Section variant="transparent" padding={0} className={contentStyles.catalogSection}>
          <VStack gap={4} hAlign="start">
            <Heading level={2} color="inherit" className={`${landingStyles.title} ${landingStyles.sectionTitle}`}>
              توان کارخانه و مدل همکاری تزریق اجرتی
            </Heading>
            <Grid columns={4} gap={3} className={landingStyles.kpiGrid}>
              {INJECTION_CAPABILITY_KPIS.map((kpi) => (
                <Card key={kpi.value} elevation="low" className={landingStyles.kpiCard}>
                  <VStack gap={2} hAlign="start">
                    <Text as="p" className={landingStyles.kpiValue}>
                      {kpi.value}
                    </Text>
                    <Heading level={3} color="inherit">
                      {kpi.label}
                    </Heading>
                    <Text as="p" size="sm" color="secondary">
                      {kpi.detail}
                    </Text>
                  </VStack>
                </Card>
              ))}
            </Grid>
            <Text as="p" size="sm" color="secondary">
              {INJECTION_CAPABILITY_NOTE}
            </Text>
            <HStack gap={3} wrap="wrap" vAlign="center">
              <Text as="span" size="sm" weight="semibold">
                راهنمای محاسبه اجرت تزریق:
              </Text>
              <LinkProvider component="a">
                {INJECTION_PRICING_GUIDES.map((guide) => (
                  <Link key={guide.href} href={guide.href} size="sm">
                    {guide.label}
                  </Link>
                ))}
              </LinkProvider>
            </HStack>
          </VStack>
        </Section>
        <Section id="service-catalog" tabIndex={-1} variant="transparent" padding={0} className={contentStyles.catalogSection}>
          <CatalogSectionHeading eyebrow="کاتالوگ منتشرشده" title="خدمات تزریق پلاستیک" description={description} />
          <PublicSearchBar action="/injection-molding" defaultValue={q} placeholder="جست‌وجو در خدمات…" />
        {result.items.length ? (
          <>
            <ContentGrid>
              {result.items.map((service) => (
                <ContentCard key={service.id} title={service.name} summary={service.summary} href={`/injection-molding/${service.slug}`} image={service.images[0]} titleLevel={3} />
              ))}
            </ContentGrid>
            <Pagination pageInfo={result.pageInfo} basePath="/injection-molding" query={q ? `q=${encodeURIComponent(q)}` : ""} />
          </>
        ) : (
          <Center className={contentStyles.section}>
            <EmptyState title="خدمت منتشرشده‌ای وجود ندارد" description="اطلاعات خدمات پس از بررسی فنی و انتشار رسمی در این بخش قرار می‌گیرد." />
          </Center>
        )}
        </Section>
        <ArticleFaq items={[...INJECTION_HUB_FAQ]} />
      </VStack>
    </main>
  );
}
