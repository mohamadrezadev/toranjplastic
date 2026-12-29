import { Card } from "@astryxdesign/core/Card";
import { Center } from "@astryxdesign/core/Center";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Link, LinkProvider } from "@astryxdesign/core/Link";
import { List, ListItem } from "@astryxdesign/core/List";
import { Section } from "@astryxdesign/core/Section";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { Breadcrumb } from "@/components/navigation";
import { EmptyState } from "@/components/feedback";
import { ArticleFaq, CatalogLandingHero, CatalogSectionHeading, ContentCard, ContentGrid, ContentTag, Pagination, PublicSearchBar, TrackedCatalogButton, contentStyles, landingStyles } from "@/components/content";
import { Button } from "@/components/ui";
import { breadcrumbJsonLd, faqPageJsonLd, serializeJsonLd } from "@/lib/jsonld";
import { MATERIAL_FAMILIES, MATERIAL_HUB_FAQ, MATERIAL_HUB_HOW_TO_INQUIRE, findMaterialFamilyByLabel, getMaterialFamilyBySlug } from "@/lib/material-families";
import { getOptionalManagedPage, listMaterials, parsePageNumber, parseSearchQuery, type PublicMaterial } from "@/lib/public-content";
import { publicCollectionMetadata } from "@/lib/content-metadata";

const pageTitle = "تأمین مواد اولیه پلیمری و گرانول تزریقی";
const description = "تأمین و استعلام گرانول تزریقی و مواد اولیه پلیمری (PP، ABS، PA6/PA66-GF30، POM، PC) به‌صورت کیسه‌ای ۲۵ کیلویی و تناژ با صدور پیش‌فاکتور رسمی.";
const persianNumber = (value: number) => value.toLocaleString("fa-IR");
export const instant = false;

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ page?: string | string[]; q?: string | string[]; family?: string | string[] }> }) {
  const resolved = await searchParams;
  const page = parsePageNumber(resolved.page);
  const q = parseSearchQuery(resolved.q);
  const familyParam = Array.isArray(resolved.family) ? resolved.family[0] : resolved.family;
  const activeFamily = familyParam ? getMaterialFamilyBySlug(familyParam.trim()) : undefined;
  const noindex = Boolean(q || activeFamily);
  const canonicalPath = !noindex && page > 1 ? `/materials?page=${page}` : "/materials";
  return publicCollectionMetadata(pageTitle, description, canonicalPath, noindex);
}

async function listAllPublishedMaterials(q?: string): Promise<PublicMaterial[]> {
  const collected: PublicMaterial[] = [];
  for (let page = 1; page <= 10; page += 1) {
    const res = q ? await listMaterials(page, q) : await listMaterials(page);
    collected.push(...res.items);
    if (page >= res.pageInfo.totalPages || res.items.length === 0) break;
  }
  return collected;
}

export default async function MaterialsPage({ searchParams }: { searchParams: Promise<{ page?: string | string[]; q?: string | string[]; family?: string | string[] }> }) {
  const resolvedParams = await searchParams;
  const page = parsePageNumber(resolvedParams.page);
  const q = parseSearchQuery(resolvedParams.q);
  const familyParam = Array.isArray(resolvedParams.family) ? resolvedParams.family[0] : resolvedParams.family;
  const activeFamily = familyParam ? getMaterialFamilyBySlug(familyParam.trim()) : undefined;

  const useDirectPage = !activeFamily && page > 1;
  const [directResult, allMaterialsForCounts, bannerPage] = await Promise.all([
    useDirectPage ? (q ? listMaterials(page, q) : listMaterials(page)) : Promise.resolve(null),
    useDirectPage
      ? listAllPublishedMaterials(q || undefined).catch(() => null)
      : listAllPublishedMaterials(q || undefined),
    getOptionalManagedPage("materials"),
  ]);

  const allMaterials = allMaterialsForCounts ?? [];
  const filterMaterials = allMaterialsForCounts ?? directResult?.items ?? [];
  const familyCounts = new Map<string, number>();
  for (const item of filterMaterials) {
    const matched = findMaterialFamilyByLabel(item.family);
    if (matched) {
      familyCounts.set(matched.slug, (familyCounts.get(matched.slug) ?? 0) + 1);
    }
  }

  const result = directResult ?? (() => {
    const filteredItems = activeFamily
      ? allMaterials.filter((item) => findMaterialFamilyByLabel(item.family)?.slug === activeFamily.slug)
      : allMaterials;
    const pageSize = 12;
    const totalPages = filteredItems.length ? Math.ceil(filteredItems.length / pageSize) : 0;
    const safePage = totalPages ? Math.min(page, totalPages) : 1;
    return {
      items: filteredItems.slice((safePage - 1) * pageSize, safePage * pageSize),
      pageInfo: { page: safePage, pageSize, total: filteredItems.length, totalPages },
    };
  })();
  const paginationQuery = new URLSearchParams();
  if (q) paginationQuery.set("q", q);
  if (activeFamily) paginationQuery.set("family", activeFamily.slug);
  const queryString = paginationQuery.toString();

  const bannerImage = bannerPage?.images[0];
  return (
    <main className={contentStyles.main}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(breadcrumbJsonLd([{ name: "خانه", path: "/" }, { name: "مواد اولیه", path: "/materials" }])),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqPageJsonLd([...MATERIAL_HUB_FAQ])) }}
      />
      <Breadcrumb items={[{ label: "خانه", href: "/" }, { label: "مواد اولیه" }]} />
      <VStack as="section" gap={0} className={`${contentStyles.section} content-container`}>
        <CatalogLandingHero
          eyebrow="تأمین مواد"
          title={bannerPage?.title ?? pageTitle}
          description={bannerPage?.summary ?? "مواد اولیه پلیمری و گرانول تزریقی منتشرشده را مرور کنید، خانواده‌ها و زیرگریدهای قابل بررسی را ببینید و برای استعلام درخواست ثبت کنید."}
          imageSrc={bannerImage?.url ?? "/branding/banners/materials.webp"}
          mobileImageSrc={bannerImage?.url}
          imageAlt={bannerImage?.alt ?? "معرفی تأمین مواد اولیه ترنج پلاستیک"}
          stamp={null}
          actions={<>
            <LinkProvider component="a">
              <Button href="#material-catalog" variant="primary">مشاهده مواد اولیه</Button>
            </LinkProvider>
            <TrackedCatalogButton
              href="/inquiry/material"
              variant="secondary"
              rel="nofollow"
              eventName="catalog_cta_inquiry_click"
              page="materials"
              placement="hero"
            >
              ثبت استعلام مواد اولیه
            </TrackedCatalogButton>
          </>}
        />
        <Section variant="transparent" padding={0} className={contentStyles.catalogSection}>
          <CatalogSectionHeading
            eyebrow="ساختار ۵ خانواده"
            title="خانواده‌های پلیمری"
            description="برای بررسی ویژگی‌ها، زیرگریدها و راهنمای انتخاب هر خانواده پلیمری، صفحه اختصاصی آن را باز کنید."
          />
          <Grid columns={5} gap={3} className={landingStyles.familyGrid}>
            {MATERIAL_FAMILIES.map((family) => (
              <Card key={family.slug} elevation="low" className={landingStyles.familyCard}>
                <VStack gap={3} hAlign="start" className={landingStyles.familyCardBody}>
                  <Heading level={3} color="inherit" className={landingStyles.title}>
                    {family.name}
                  </Heading>
                  <Text as="p" size="sm" color="secondary" maxLines={3} hasTruncateTooltip={false}>
                    {family.summary}
                  </Text>
                  <Link href={`/materials/family/${family.slug}`} className={landingStyles.familyCardLink}>
                    مشاهده خانواده و زیرگریدها <span aria-hidden="true">←</span>
                  </Link>
                </VStack>
              </Card>
            ))}
          </Grid>
        </Section>
        <Section id="material-catalog" tabIndex={-1} variant="transparent" padding={0} className={contentStyles.catalogSection}>
          <CatalogSectionHeading eyebrow="کاتالوگ منتشرشده" title="مواد اولیه" description={description} />
          <PublicSearchBar action="/materials" defaultValue={q} placeholder="جست‌وجو در مواد اولیه…" />
          {filterMaterials.length > 0 || page > 1 || Boolean(activeFamily) ? (
            <HStack as="nav" aria-label="فیلتر خانواده پلیمری" gap={2} wrap="wrap" className={landingStyles.filterNav}>
              <Button href={q ? `/materials?q=${encodeURIComponent(q)}#material-catalog` : "/materials#material-catalog"} variant={!activeFamily ? "primary" : "secondary"}>
                {filterMaterials.length > 0
                  ? `همه خانواده‌ها (${persianNumber(filterMaterials.length)})`
                  : "همه خانواده‌ها"}
              </Button>
              {MATERIAL_FAMILIES.map((family) => {
                const count = familyCounts.get(family.slug) ?? 0;
                const params = new URLSearchParams();
                if (q) params.set("q", q);
                params.set("family", family.slug);
                const isSelected = activeFamily?.slug === family.slug;
                return (
                  <Button
                    key={family.slug}
                    href={`/materials?${params.toString()}#material-catalog`}
                    variant={isSelected ? "primary" : "secondary"}
                  >
                    {family.name} ({persianNumber(count)})
                  </Button>
                );
              })}
            </HStack>
          ) : null}
        {result.items.length ? (
          <>
            <ContentGrid>
              {result.items.map((item) => (
                <ContentCard
                  key={item.id}
                  title={item.name}
                  summary={item.summary}
                  href={`/materials/${item.slug}`}
                  image={item.images[0]}
                  titleLevel={3}
                  // Grades are LTR codes; tags render only when the API supplies them.
                  meta={item.family || item.grade ? <>
                    {item.family ? <ContentTag>{item.family}</ContentTag> : null}
                    {item.grade ? <ContentTag ltr>{item.grade}</ContentTag> : null}
                  </> : undefined}
                />
              ))}
            </ContentGrid>
            <Pagination pageInfo={result.pageInfo} basePath="/materials" query={queryString} />
          </>
        ) : (
          <Center className={contentStyles.section}>
            <EmptyState
              title={page > 1 || Boolean(activeFamily) || Boolean(q) ? "در این صفحه ماده‌ای یافت نشد" : "ماده منتشرشده‌ای وجود ندارد"}
              description={
                page > 1 || Boolean(activeFamily) || Boolean(q)
                  ? "شماره صفحه یا فیلتر انتخاب‌شده خارج از فهرست مواد منتشرشده است. می‌توانید به صفحه اول مواد اولیه بازگردید."
                  : "فهرست مواد پس از تأیید اطلاعات و انتشار رسمی در این بخش نمایش داده می‌شود."
              }
              action={
                page > 1 || Boolean(activeFamily) || Boolean(q)
                  ? {
                      label: "بازگشت به صفحه اول مواد اولیه",
                      href: q && page > 1 && !activeFamily ? `/materials?q=${encodeURIComponent(q)}` : "/materials",
                    }
                  : undefined
              }
            />
          </Center>
        )}
        </Section>
        <Section variant="transparent" padding={0} className={contentStyles.catalogSection}>
          <Card elevation="low">
            <VStack gap={3} hAlign="start">
              <Heading level={2} color="inherit" className={`${landingStyles.title} ${landingStyles.sectionTitle}`}>
                روند استعلام مواد اولیه
              </Heading>
              <List listStyle="decimal" density="compact" edge="flush">
                {MATERIAL_HUB_HOW_TO_INQUIRE.map((step) => (
                  <ListItem key={step} align="first-line" label={step} />
                ))}
              </List>
            </VStack>
          </Card>
        </Section>
        <ArticleFaq items={[...MATERIAL_HUB_FAQ]} />
      </VStack>
    </main>
  );
}
