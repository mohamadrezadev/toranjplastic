import type { Metadata } from "next";
import { Center } from "@astryxdesign/core/Center";
import { HStack } from "@astryxdesign/core/HStack";
import { Link } from "@astryxdesign/core/Link";
import { VStack } from "@astryxdesign/core/VStack";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/navigation";
import { EmptyState } from "@/components/feedback";
import { ArticleMeta, ContentCard, ContentGrid, ContentPageHeading, Pagination, contentStyles } from "@/components/content";
import { parseStrictPageNumber } from "@/lib/public-content";
import { listStrapiArticles, listStrapiCategories, getStrapiCategory, isStrapiNotFoundError, type StrapiCategory } from "@/lib/strapi";
import { publicCollectionMetadata } from "@/lib/content-metadata";
import { breadcrumbJsonLd, serializeJsonLd } from "@/lib/jsonld";
import { ArticleCategoryTabs } from "../../ArticleCategoryTabs";
import styles from "../../articles.module.css";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
};
export const instant = false;

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<{ page?: string | string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const resolvedSearch = searchParams ? await searchParams : {};
  const { page, valid } = parseStrictPageNumber(resolvedSearch.page);
  if (!valid) {
    return { title: "صفحه پیدا نشد", robots: { index: false, follow: false } };
  }
  try {
    const category = await getStrapiCategory(slug);
    const basePath = `/articles/category/${category.slug}`;
    const canonicalPath = page > 1 ? `${basePath}?page=${page}` : basePath;
    return publicCollectionMetadata(
      `مقالات دسته‌بندی ${category.name}`,
      category.description || `مجموعه مقالات و مطالب آموزشی در دسته‌بندی ${category.name} ترنج پلاستیک`,
      canonicalPath,
    );
  } catch (error) {
    if (isStrapiNotFoundError(error)) {
      return { title: "دسته‌بندی پیدا نشد", robots: { index: false, follow: false } };
    }
    throw error;
  }
}

/*
 * Article category collection (OpenSpec change rebuild-ui-with-astryx,
 * task 5.3). The shared frame convention: an Astryx VStack page frame and a
 * Center for the honest empty state. The category strip persists from the
 * article index and marks this category as the current view; the strip, like
 * the index, is omitted when the category list is unavailable. A failed
 * article list reaches the route error boundary, not the empty state (OD-3).
 */
export default async function ArticleCategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { page, valid } = parseStrictPageNumber((await searchParams).page);
  if (!valid) {
    notFound();
  }

  let category: StrapiCategory;
  try {
    category = await getStrapiCategory(slug);
  } catch (error) {
    if (isStrapiNotFoundError(error)) {
      notFound();
    }
    throw error;
  }

  const [result, categories] = await Promise.all([
    listStrapiArticles({ page, categorySlug: category.slug }),
    listStrapiCategories().catch(() => []),
  ]);

  if (page > 1 && page > result.pageInfo.totalPages) {
    notFound();
  }

  const currentPath = `/articles/category/${category.slug}`;
  // The current category always has its tab, even if the list response omits it.
  const stripCategories = categories.some((entry) => entry.slug === category.slug) ? categories : [...categories, category];
  const breadcrumbSchema = breadcrumbJsonLd([
    { name: "خانه", path: "/" },
    { name: "مقالات", path: "/articles" },
    { name: category.name, path: currentPath },
  ]);

  return (
    <main className={contentStyles.main}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbSchema) }}
      />
      <Breadcrumb
        items={[
          { label: "خانه", href: "/" },
          { label: "مقالات", href: "/articles" },
          { label: category.name },
        ]}
      />
      <VStack as="section" gap={0} className={`${contentStyles.section} content-container`}>
        <ContentPageHeading
          eyebrow="دسته‌بندی مقالات"
          title={category.name}
          description={category.description || `مجموعه مقالات و مطالب آموزشی منتشرشده در دسته‌بندی ${category.name}.`}
        />

        {categories.length > 0 ? (
          <ArticleCategoryTabs className={styles.categoryNav} value={currentPath} categories={stripCategories.map(({ slug: categorySlug, name }) => ({ slug: categorySlug, name }))} />
        ) : null}

        <HStack className={styles.backLink}>
          <Link href="/articles" size="sm" weight="bold" className={styles.targetLink}>
            <span aria-hidden="true">←</span> مشاهده همه دسته‌بندی‌ها و مقالات
          </Link>
        </HStack>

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
                  meta={<ArticleMeta category={category} publishedAt={item.publishedAt} />}
                />
              ))}
            </ContentGrid>
            <Pagination pageInfo={result.pageInfo} basePath={`/articles/category/${category.slug}`} />
          </>
        ) : (
          <Center className={contentStyles.section}>
            <EmptyState
              title={`مقاله‌ای در دسته‌بندی «${category.name}» منتشر نشده است`}
              description="مقاله‌های جدید پس از انتشار رسمی در این بخش قرار می‌گیرند."
            />
          </Center>
        )}
      </VStack>
    </main>
  );
}
