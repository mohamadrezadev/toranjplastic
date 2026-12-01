import type { Metadata } from "next";
import { Divider } from "@astryxdesign/core/Divider";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/navigation";
import {
  ArticleFaq,
  ArticleLeadCta,
  ArticleMeta,
  ArticleReferences,
  ArticleRelatedLinks,
  ArticleToc,
  ContentCard,
  ContentGrid,
  ContentTag,
  DetailHero,
  PreservedText,
  StrapiRichContent,
  contentStyles,
  extractTocFromBlocks,
} from "@/components/content";
import { getStrapiArticle, getRelatedStrapiArticles, isStrapiNotFoundError, StrapiArticle } from "@/lib/strapi";
import { publicContentMetadata } from "@/lib/content-metadata";
import { articleJsonLd, breadcrumbJsonLd, faqPageJsonLd, serializeJsonLd } from "@/lib/jsonld";
import styles from "../articles.module.css";

type Props = { params: Promise<{ slug: string }> };
export const instant = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const item = await getStrapiArticle((await params).slug);
    const meta = publicContentMetadata({
      title: item.title,
      path: `/articles/${item.slug}`,
      summary: item.summary,
      metaTitle: item.metaTitle,
      metaDescription: item.metaDescription,
      images: item.featuredImage ? [item.featuredImage] : [],
      openGraphType: "article",
      publishedTime: item.publishedAt,
      modifiedTime: item.updatedAt || item.publishedAt,
      section: item.category?.name,
    });

    if (item.canonicalUrl) {
      meta.alternates = {
        ...meta.alternates,
        canonical: item.canonicalUrl,
      };
    }

    return meta;
  } catch (error) {
    if (isStrapiNotFoundError(error)) {
      return { title: "مقاله پیدا نشد", robots: { index: false, follow: false } };
    }
    throw error;
  }
}

/*
 * Article detail (OpenSpec change rebuild-ui-with-astryx, task 5.3). The
 * record is an Astryx VStack rendered as <article> (the shared frame
 * convention). The tags keep an explicit list role, and related cards take
 * level-three titles under their region's level-two heading.
 *
 * Each tag is the shared wrapping ContentTag (an Astryx Badge), not an Astryx
 * Token: a Token takes a string label and cuts a long one with an ellipsis, so
 * a tag wider than the screen lost its end (and, being a min-width:auto flex
 * item, widened the page). The tag text sits in a <bdi>, so the "#" stays on
 * the same side as the first letter of a Latin tag instead of landing after it.
 */
export default async function ArticleDetailPage({ params }: Props) {
  const { slug } = await params;

  let item: StrapiArticle;
  try {
    item = await getStrapiArticle(slug);
  } catch (error) {
    if (isStrapiNotFoundError(error)) {
      notFound();
    }
    throw error;
  }

  const relatedArticles = await getRelatedStrapiArticles(
    item.slug,
    item.category?.slug,
    item.tags,
    3,
  ).catch(() => []);

  const breadcrumbItems = [
    { label: "خانه", href: "/" },
    { label: "مقالات", href: "/articles" },
    ...(item.category ? [{ label: item.category.name, href: `/articles/category/${item.category.slug}` }] : []),
    { label: item.title },
  ];

  const breadcrumbSchema = breadcrumbJsonLd([
    { name: "خانه", path: "/" },
    { name: "مقالات", path: "/articles" },
    ...(item.category ? [{ name: item.category.name, path: `/articles/category/${item.category.slug}` }] : []),
    { name: item.title, path: `/articles/${item.slug}` },
  ]);

  const hasBlocks = Array.isArray(item.bodyBlocks) && item.bodyBlocks.length > 0;
  const tocItems = hasBlocks ? extractTocFromBlocks(item.bodyBlocks) : [];
  const paragraphs = !hasBlocks ? item.body.split(/\n{2,}/).filter((p) => p.trim().length > 0) : [];
  const hasMidSplit = !hasBlocks && paragraphs.length >= 4;
  const firstHalfBody = hasMidSplit ? paragraphs.slice(0, Math.ceil(paragraphs.length / 2)).join("\n\n") : item.body;
  const secondHalfBody = hasMidSplit ? paragraphs.slice(Math.ceil(paragraphs.length / 2)).join("\n\n") : "";
  const faqItems = item.faq ?? [];
  const authorLabel = item.author?.name || "تیم فنی ترنج پلاستیک";

  return (
    <main className={contentStyles.main}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(articleJsonLd(item)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbSchema) }}
      />
      {faqItems.length > 0 ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqPageJsonLd(faqItems)) }}
        />
      ) : null}
      <Breadcrumb items={breadcrumbItems} />
      <VStack as="article" gap={0} className={`${contentStyles.section} content-container ${contentStyles.managed}`}>
        <DetailHero
          eyebrow={item.category?.name || "مقاله دانشنامه"}
          title={item.title}
          summary={item.summary}
          image={item.featuredImage}
          meta={
            <>
              <ArticleMeta category={item.category} publishedAt={item.publishedAt} categoryLink />
              <Text type="supporting" size="sm" color="secondary">
                نویسنده: {authorLabel}
                {item.technicalReviewer ? ` | بازبین فنی: ${item.technicalReviewer.name}` : ""}
              </Text>
            </>
          }
        />

        {hasBlocks ? (
          <>
            <ArticleToc items={tocItems} />
            <StrapiRichContent
              title="متن مقاله"
              blocks={item.bodyBlocks}
              midCta={<ArticleLeadCta slug={item.slug} placement="mid" />}
            />
          </>
        ) : (
          <>
            <PreservedText title="متن مقاله" body={firstHalfBody} />
            {hasMidSplit ? <ArticleLeadCta slug={item.slug} placement="mid" /> : null}
            {secondHalfBody ? <PreservedText title="" body={secondHalfBody} /> : null}
          </>
        )}
        <ArticleLeadCta slug={item.slug} placement="end" />
        <ArticleFaq items={faqItems} />
        <ArticleReferences items={item.references} />
        <ArticleRelatedLinks items={item.relatedLinks} />

        {item.tags.length > 0 ? (
          <HStack gap={2} wrap="wrap" vAlign="center" className={styles.tags}>
            <Text id="article-tags-label" size="sm" weight="bold" color="secondary">برچسب‌ها:</Text>
            {/* An explicit list role: Safari/VoiceOver drops implicit list semantics from a list without markers. */}
            <HStack as="ul" role="list" gap={2} wrap="wrap" aria-labelledby="article-tags-label" className={styles.tagList}>
              {item.tags.map((tag) => (
                <li key={tag.id}>
                  <ContentTag><bdi>#{tag.name}</bdi></ContentTag>
                </li>
              ))}
            </HStack>
          </HStack>
        ) : null}

        {relatedArticles.length > 0 ? (
          <section className={styles.related} aria-labelledby="related-articles-title">
            <Divider />
            <Heading level={2} id="related-articles-title" color="inherit" className={styles.relatedTitle}>
              مقاله‌های مرتبط
            </Heading>
            <ContentGrid>
              {relatedArticles.map((rel) => (
                <ContentCard
                  key={rel.id}
                  title={rel.title}
                  summary={rel.summary}
                  href={`/articles/${rel.slug}`}
                  image={rel.featuredImage}
                  titleLevel={3}
                  meta={<ArticleMeta category={rel.category} publishedAt={rel.publishedAt} />}
                />
              ))}
            </ContentGrid>
          </section>
        ) : null}
      </VStack>
    </main>
  );
}
