import { Center } from "@astryxdesign/core/Center";
import { VStack } from "@astryxdesign/core/VStack";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/navigation";
import { EmptyState } from "@/components/feedback";
import { ArticleMeta, ContentCard, ContentGrid, ContentPageHeading, Pagination, PublicSearchBar, contentStyles } from "@/components/content";
import { parseSearchQuery, parseStrictPageNumber } from "@/lib/public-content";
import { listStrapiArticles, listStrapiCategories } from "@/lib/strapi";
import { breadcrumbJsonLd, collectionPageJsonLd, serializeJsonLd } from "@/lib/jsonld";
import { publicCollectionMetadata } from "@/lib/content-metadata";
import { ArticleCategoryTabs } from "./ArticleCategoryTabs";
import styles from "./articles.module.css";

const pageTitle = "مقالات و دانشنامه تزریق پلاستیک و مواد پلیمری";
const description = "دانشنامه تخصصی ترنج پلاستیک؛ راهنمای انتخاب مواد اولیه پلیمری، عیب‌یابی فرآیند قالب‌گیری تزریقی و نکات فنی تولید قطعات پلاستیکی.";
export const instant = false;

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ page?: string | string[]; q?: string | string[] }> }) {
  const resolved = await searchParams;
  const q = parseSearchQuery(resolved.q);
  const { page, valid } = parseStrictPageNumber(resolved.page);
  if (!valid) {
    return { title: "صفحه پیدا نشد", robots: { index: false, follow: false } };
  }
  const canonicalPath = !q && page > 1 ? `/articles?page=${page}` : "/articles";
  return publicCollectionMetadata(pageTitle, description, canonicalPath, Boolean(q));
}

/*
 * Article collection (OpenSpec change rebuild-ui-with-astryx, task 5.3).
 * The shared frame convention: an Astryx VStack page frame and a Center for
 * the honest empty state. The category strip marks this view ("/articles")
 * as current; each card links its category through the shared ArticleMeta.
 * An upstream failure of the article list renders the shared error screen.
 */
export default async function ArticlesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[]; q?: string | string[] }>;
}) {
  const resolvedParams = await searchParams;
  const { page, valid } = parseStrictPageNumber(resolvedParams.page);
  if (!valid) {
    notFound();
  }
  const q = parseSearchQuery(resolvedParams.q);

  // A failed article list reaches the route error boundary instead of reading
  // as an empty catalog (owner decision OD-3); only the optional category
  // strip tolerates its own failure.
  const [result, categories] = await Promise.all([
    listStrapiArticles(q ? { page, q } : { page }),
    listStrapiCategories().catch(() => []),
  ]);

  if (page > 1 && page > result.pageInfo.totalPages) {
    notFound();
  }

  return (
    <main className={contentStyles.main}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(
            breadcrumbJsonLd([{ name: "خانه", path: "/" }, { name: "مقالات", path: "/articles" }]),
          ),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(collectionPageJsonLd({ name: pageTitle, description, path: "/articles" })),
        }}
      />
      <Breadcrumb items={[{ label: "خانه", href: "/" }, { label: "مقالات" }]} />
      <VStack as="section" gap={0} className={`${contentStyles.section} content-container`}>
        <ContentPageHeading eyebrow="دانشنامه" title="مقالات تخصصی" description={description} />
        <PublicSearchBar action="/articles" defaultValue={q} placeholder="جست‌وجو در مقالات…" />

        {categories.length > 0 ? (
          <ArticleCategoryTabs className={styles.categoryNav} categories={categories.map(({ slug, name }) => ({ slug, name }))} />
        ) : null}

        {result.items.length ? (
          <>
            <ContentGrid>
              {result.items.map((item) => (
                <ContentCard
                  key={item.id}
                  title={item.title}
                  summary={item.summary}
                  href={`/articles/${item.slug}`}
                  image={item.featuredImage}
                  meta={<ArticleMeta category={item.category} publishedAt={item.publishedAt} categoryLink />}
                />
              ))}
            </ContentGrid>
            <Pagination pageInfo={result.pageInfo} basePath="/articles" query={q ? `q=${encodeURIComponent(q)}` : ""} />
          </>
        ) : (
          <Center className={contentStyles.section}>
            <EmptyState
              title="مقاله منتشرشده‌ای وجود ندارد"
              description="مقاله‌ها پس از بازبینی و انتشار رسمی در سامانه مدیریت محتوا در این بخش قرار می‌گیرند."
            />
          </Center>
        )}
      </VStack>
    </main>
  );
}
