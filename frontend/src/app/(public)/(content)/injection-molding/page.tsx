import { Center } from "@astryxdesign/core/Center";
import { LinkProvider } from "@astryxdesign/core/Link";
import { Section } from "@astryxdesign/core/Section";
import { VStack } from "@astryxdesign/core/VStack";
import { Breadcrumb } from "@/components/navigation";
import { EmptyState } from "@/components/feedback";
import { CatalogLandingHero, CatalogSectionHeading, ContentCard, ContentGrid, Pagination, PublicSearchBar, contentStyles } from "@/components/content";
import { Button } from "@/components/ui";
import { getOptionalManagedPage, listServices, parsePageNumber, parseSearchQuery } from "@/lib/public-content";
import { publicCollectionMetadata } from "@/lib/content-metadata";

const description = "خدمات تزریق پلاستیک منتشرشده بر پایه اطلاعات فنی تأییدشده؛ جزئیات ظرفیت تنها در صورت انتشار رسمی نمایش داده می‌شود.";
export const instant = false;

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const q = parseSearchQuery((await searchParams).q);
  return publicCollectionMetadata("خدمات تزریق پلاستیک", description, "/injection-molding", Boolean(q));
}

/*
 * Injection-service collection (OpenSpec change rebuild-ui-with-astryx,
 * task 5.3). Astryx VStack carries the page frame and Center the honest empty
 * state. The landing is the same structured hero as /products (owner decision
 * OD-2): the approved artwork, an in-page action to the catalog (a native
 * anchor, see /products) and the existing inquiry route, without a decorative
 * stamp. No capacity or pricing is shown unless the API publishes it.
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
      <Breadcrumb items={[{ label: "خانه", href: "/" }, { label: "تزریق پلاستیک" }]} />
      <VStack as="section" gap={0} className={`${contentStyles.section} content-container`}>
        <CatalogLandingHero
          eyebrow="خدمات صنعتی"
          title={bannerPage?.title ?? "خدمات تزریق پلاستیک"}
          description={bannerPage?.summary ?? "خدمات تزریق پلاستیک منتشرشده را مرور کنید، جزئیات فنی تأییدشده هر مورد را بخوانید و در صورت نیاز درخواست بررسی ثبت کنید."}
          imageSrc={bannerImage?.url ?? "/branding/banners/injection-services.png"}
          mobileImageSrc={bannerImage?.url ?? result.items[0]?.images[0]?.url}
          imageAlt={bannerImage?.alt ?? "معرفی خدمات تزریق پلاستیک ترنج"}
          stamp={null}
          actions={<>
            <LinkProvider component="a">
              <Button href="#service-catalog" variant="primary">مشاهده خدمات</Button>
            </LinkProvider>
            <Button href="/inquiry/injection" variant="secondary">ثبت درخواست خدمات تزریق پلاستیک</Button>
          </>}
        />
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
      </VStack>
    </main>
  );
}
