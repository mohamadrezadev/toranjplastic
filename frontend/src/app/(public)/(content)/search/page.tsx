import type { Metadata } from "next";
import { Heading } from "@astryxdesign/core/Heading";
import { VStack } from "@astryxdesign/core/VStack";
import { Breadcrumb } from "@/components/navigation";
import { EmptyState } from "@/components/feedback";
import { ContentCard, ContentGrid, ContentPageHeading, PublicSearchBar, contentStyles } from "@/components/content";
import { publicCollectionMetadata } from "@/lib/content-metadata";
import { listMaterials, listProducts, listServices, parseSearchQuery } from "@/lib/public-content";
import { listStrapiArticles } from "@/lib/strapi";

const description = "جست‌وجوی سراسری در محصولات، مواد اولیه، خدمات تزریق پلاستیک و مقالات ترنج پلاستیک.";
export const metadata: Metadata = publicCollectionMetadata("جست‌وجو", description, "/search", true);
export const instant = false;

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const q = parseSearchQuery((await searchParams).q);

  const [products, materials, services, articles] = q
    ? await Promise.all([
        listProducts(1, q).catch(() => ({ items: [] })),
        listMaterials(1, q).catch(() => ({ items: [] })),
        listServices(1, q).catch(() => ({ items: [] })),
        listStrapiArticles({ page: 1, pageSize: 12, q }).catch(() => ({ items: [] })),
      ])
    : [{ items: [] }, { items: [] }, { items: [] }, { items: [] }];

  const totalResults =
    products.items.length + materials.items.length + services.items.length + articles.items.length;

  return (
    <main className={contentStyles.main}>
      <Breadcrumb items={[{ label: "خانه", href: "/" }, { label: "جست‌وجو" }]} />
      <VStack as="section" gap={5} className={`${contentStyles.section} content-container`}>
        <ContentPageHeading eyebrow="جست‌وجوی سایت" title="جست‌وجو در ترنج پلاستیک" description={description} />
        <PublicSearchBar action="/search" defaultValue={q} placeholder="نام محصول، ماده اولیه، خدمت یا مقاله را بنویسید…" />

        {!q ? (
          <EmptyState title="عبارتی برای جست‌وجو وارد کنید" description="می‌توانید نام محصول، کد یا گرید مواد اولیه، خدمات تزریق یا موضوع مقاله را جست‌وجو کنید." />
        ) : totalResults === 0 ? (
          <EmptyState title="نتیجه‌ای یافت نشد" description={`برای عبارت «${q}» مورد منتشرشده‌ای پیدا نشد.`} />
        ) : (
          <VStack gap={6}>
            {products.items.length > 0 ? (
              <VStack gap={3}>
                <Heading level={2} color="inherit">محصولات ({products.items.length.toLocaleString("fa-IR")})</Heading>
                <ContentGrid>
                  {products.items.map((item) => (
                    <ContentCard key={item.id} title={item.name} summary={item.summary} href={`/products/${item.slug}`} image={item.images[0]} titleLevel={3} />
                  ))}
                </ContentGrid>
              </VStack>
            ) : null}

            {materials.items.length > 0 ? (
              <VStack gap={3}>
                <Heading level={2} color="inherit">مواد اولیه ({materials.items.length.toLocaleString("fa-IR")})</Heading>
                <ContentGrid>
                  {materials.items.map((item) => (
                    <ContentCard key={item.id} title={item.name} summary={item.summary} href={`/materials/${item.slug}`} image={item.images[0]} titleLevel={3} />
                  ))}
                </ContentGrid>
              </VStack>
            ) : null}

            {services.items.length > 0 ? (
              <VStack gap={3}>
                <Heading level={2} color="inherit">خدمات تزریق پلاستیک ({services.items.length.toLocaleString("fa-IR")})</Heading>
                <ContentGrid>
                  {services.items.map((item) => (
                    <ContentCard key={item.id} title={item.name} summary={item.summary} href={`/injection-molding/${item.slug}`} image={item.images[0]} titleLevel={3} />
                  ))}
                </ContentGrid>
              </VStack>
            ) : null}

            {articles.items.length > 0 ? (
              <VStack gap={3}>
                <Heading level={2} color="inherit">مقالات ({articles.items.length.toLocaleString("fa-IR")})</Heading>
                <ContentGrid>
                  {articles.items.map((item) => (
                    <ContentCard key={item.id} title={item.title} summary={item.summary} href={`/articles/${item.slug}`} image={item.featuredImage} titleLevel={3} />
                  ))}
                </ContentGrid>
              </VStack>
            ) : null}
          </VStack>
        )}
      </VStack>
    </main>
  );
}
