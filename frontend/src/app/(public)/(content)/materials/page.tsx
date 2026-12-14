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
import { ArticleFaq, CatalogLandingHero, CatalogSectionHeading, ContentCard, ContentGrid, ContentTag, Pagination, PublicSearchBar, TrackedCatalogButton, contentStyles } from "@/components/content";
import { Button } from "@/components/ui";
import { breadcrumbJsonLd, faqPageJsonLd, serializeJsonLd } from "@/lib/jsonld";
import { MATERIAL_FAMILIES, MATERIAL_HUB_FAQ, MATERIAL_HUB_HOW_TO_INQUIRE, findMaterialFamilyByLabel, getMaterialFamilyBySlug } from "@/lib/material-families";
import { getOptionalManagedPage, listMaterials, parsePageNumber, parseSearchQuery, type PublicMaterial } from "@/lib/public-content";
import { publicCollectionMetadata } from "@/lib/content-metadata";

const pageTitle = "تأمین مواد اولیه پلیمری و گرانول تزریقی";
const description = "تأمین مواد اولیه پلیمری و گرانول تزریقی برای بررسی و استعلام؛ حضور در فهرست به معنی تضمین موجودی، قیمت یا زمان تحویل نیست.";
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

  const [allMaterials, bannerPage] = await Promise.all([
    listAllPublishedMaterials(q || undefined),
    getOptionalManagedPage("materials"),
  ]);

  const familyCounts = new Map<string, number>();
  for (const item of allMaterials) {
    const matched = findMaterialFamilyByLabel(item.family);
    if (matched) {
      familyCounts.set(matched.slug, (familyCounts.get(matched.slug) ?? 0) + 1);
    }
  }

  const filteredItems = activeFamily
    ? allMaterials.filter((item) => findMaterialFamilyByLabel(item.family)?.slug === activeFamily.slug)
    : allMaterials;

  const pageSize = 12;
  const totalPages = filteredItems.length ? Math.ceil(filteredItems.length / pageSize) : 0;
  const safePage = totalPages ? Math.min(page, totalPages) : 1;
  const pageItems = filteredItems.slice((safePage - 1) * pageSize, safePage * pageSize);
  const result = {
    items: pageItems,
    pageInfo: { page: safePage, pageSize, total: filteredItems.length, totalPages },
  };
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
          <Grid columns={{ minWidth: 240, max: 3 }} gap={4}>
            {MATERIAL_FAMILIES.map((family) => (
              <Card key={family.slug} elevation="low">
                <VStack gap={3} hAlign="start">
                  <Heading level={3} color="inherit">
                    {family.name}
                  </Heading>
                  <Text as="p" size="sm" color="secondary">
                    {family.summary}
                  </Text>
                  <Link href={`/materials/family/${family.slug}`}>
                    مشاهده خانواده و زیرگریدها ←
                  </Link>
                </VStack>
              </Card>
            ))}
          </Grid>
        </Section>
        <Section id="material-catalog" tabIndex={-1} variant="transparent" padding={0} className={contentStyles.catalogSection}>
          <CatalogSectionHeading eyebrow="کاتالوگ منتشرشده" title="مواد اولیه" description={description} />
          <PublicSearchBar action="/materials" defaultValue={q} placeholder="جست‌وجو در مواد اولیه…" />
          {allMaterials.length > 0 ? (
            <HStack as="nav" aria-label="فیلتر خانواده پلیمری" gap={2} wrap="wrap">
              <Button href={q ? `/materials?q=${encodeURIComponent(q)}#material-catalog` : "/materials#material-catalog"} variant={!activeFamily ? "primary" : "secondary"}>
                همه خانواده‌ها ({persianNumber(allMaterials.length)})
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
            <EmptyState title="ماده منتشرشده‌ای وجود ندارد" description="فهرست مواد پس از تأیید اطلاعات و انتشار رسمی در این بخش نمایش داده می‌شود." />
          </Center>
        )}
        </Section>
        <Section variant="transparent" padding={0} className={contentStyles.catalogSection}>
          <Card elevation="low">
            <VStack gap={3} hAlign="start">
              <Heading level={2} color="inherit">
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
