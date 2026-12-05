import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Link } from "@astryxdesign/core/Link";
import { List, ListItem } from "@astryxdesign/core/List";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { Fragment, type ReactNode } from "react";
import type {
  StrapiBlock,
  StrapiFaqItem,
  StrapiInlineNode,
  StrapiReferenceItem,
  StrapiRelatedLink,
  StrapiTextNode,
} from "@/lib/strapi";
import { PreservedText } from "./ContentPage";
import { SkeletonImage } from "./SkeletonImage";
import styles from "./Content.module.css";

export interface TocItem {
  id: string;
  level: 2 | 3;
  text: string;
}

export function isSafeHref(rawUrl: string | null | undefined): boolean {
  if (!rawUrl) return false;
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/") || trimmed.startsWith("#")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:" || parsed.protocol === "mailto:" || parsed.protocol === "tel:";
  } catch {
    return false;
  }
}

function getInlinePlainText(nodes: StrapiInlineNode[] | undefined): string {
  if (!Array.isArray(nodes)) return "";
  return nodes
    .map((node) => {
      if (node.type === "text") return node.text;
      if (node.type === "link") return node.children.map((child) => child.text).join("");
      return "";
    })
    .join("")
    .trim();
}

export function normalizeHeadingId(text: string, index: number): string {
  const slug = text
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return slug ? `sec-${index + 1}-${slug}` : `sec-${index + 1}`;
}

export function extractTocFromBlocks(blocks: StrapiBlock[] | null | undefined): TocItem[] {
  if (!Array.isArray(blocks)) return [];
  const items: TocItem[] = [];
  blocks.forEach((block, index) => {
    if (block.type === "heading" && (block.level === 2 || block.level === 3)) {
      const text = getInlinePlainText(block.children);
      if (text) {
        items.push({
          id: normalizeHeadingId(text, index),
          level: block.level,
          text,
        });
      }
    }
  });
  return items;
}

function renderTextNode(node: StrapiTextNode, key: string): ReactNode {
  let content: ReactNode = node.text;
  if (node.code) content = <code key={`${key}-code`}>{content}</code>;
  if (node.bold) content = <strong key={`${key}-b`}>{content}</strong>;
  if (node.italic) content = <em key={`${key}-i`}>{content}</em>;
  if (node.underline) content = <u key={`${key}-u`}>{content}</u>;
  if (node.strikethrough) content = <s key={`${key}-s`}>{content}</s>;
  return <span key={key}>{content}</span>;
}

function renderInlineNodes(nodes: StrapiInlineNode[] | undefined, prefix: string): ReactNode {
  if (!Array.isArray(nodes)) return null;
  return nodes.map((node, idx) => {
    const key = `${prefix}-${idx}`;
    if (node.type === "text") {
      return renderTextNode(node, key);
    }
    if (node.type === "link") {
      const children = node.children.map((child, childIdx) => renderTextNode(child, `${key}-${childIdx}`));
      if (!isSafeHref(node.url)) {
        return <span key={key}>{children}</span>;
      }
      const isExternal = node.url.startsWith("http://") || node.url.startsWith("https://");
      return (
        <Link
          key={key}
          href={node.url}
          {...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
          {children}
        </Link>
      );
    }
    return null;
  });
}

export function ArticleToc({ items }: { items: TocItem[] }) {
  if (items.length < 2) return null;
  return (
    <nav aria-label="فهرست مطالب" className={styles.inquirySection}>
      <Card elevation="low" className={styles.inquiryCard}>
        <VStack gap={3} hAlign="start">
          <Heading level={2} id="article-toc-title" color="inherit" className={styles.title}>
            فهرست مطالب
          </Heading>
          <List listStyle="disc" density="compact" edge="flush" className={styles.tocList}>
            {items.map((item) => (
              <ListItem
                key={item.id}
                align="first-line"
                label={
                  <Link href={`#${item.id}`} weight={item.level === 2 ? "bold" : undefined}>
                    {item.text}
                  </Link>
                }
              />
            ))}
          </List>
        </VStack>
      </Card>
    </nav>
  );
}

function renderSingleBlock(block: StrapiBlock, index: number): ReactNode {
  const key = `block-${index}`;
  switch (block.type) {
    case "heading": {
      const text = getInlinePlainText(block.children);
      const level: 2 | 3 = block.level <= 2 ? 2 : 3;
      const id = text ? normalizeHeadingId(text, index) : undefined;
      return (
        <Heading key={key} id={id} level={level} color="inherit" className={styles.title}>
          {renderInlineNodes(block.children, key)}
        </Heading>
      );
    }
    case "paragraph": {
      const text = getInlinePlainText(block.children);
      if (!text) return null;
      return (
        <Text as="p" key={key} className={styles.preserved}>
          {renderInlineNodes(block.children, key)}
        </Text>
      );
    }
    case "list": {
      return (
        <List
          key={key}
          listStyle={block.format === "ordered" ? "decimal" : "disc"}
          density="compact"
          edge="flush"
        >
          {block.children.map((item, itemIdx) => (
            <ListItem
              key={`${key}-li-${itemIdx}`}
              align="first-line"
              label={<Text>{renderInlineNodes(item.children, `${key}-li-${itemIdx}`)}</Text>}
            />
          ))}
        </List>
      );
    }
    case "quote": {
      return (
        <blockquote key={key}>
          <Card elevation="low">
            <Text as="p" color="secondary">
              {renderInlineNodes(block.children, key)}
            </Text>
          </Card>
        </blockquote>
      );
    }
    case "code": {
      return (
        <Card key={key} elevation="low">
          <pre dir="ltr">
            <code>{block.children.map((c) => c.text).join("")}</code>
          </pre>
        </Card>
      );
    }
    case "image": {
      if (!block.image?.url || !isSafeHref(block.image.url)) return null;
      return (
        <SkeletonImage
          key={key}
          src={block.image.url}
          alt={block.image.alternativeText || ""}
          width={block.image.width || 1200}
          height={block.image.height || 675}
          loading="lazy"
          decoding="async"
          className={styles.galleryImage}
        />
      );
    }
    default:
      return null;
  }
}

export function StrapiRichContent({
  blocks,
  fallbackBody,
  title = "متن مقاله",
  midCta,
}: {
  blocks?: StrapiBlock[] | null;
  fallbackBody?: string | null;
  title?: string;
  midCta?: ReactNode;
}) {
  if (!Array.isArray(blocks) || blocks.length === 0) {
    return <PreservedText title={title} body={fallbackBody} />;
  }

  let midIndex = midCta && blocks.length >= 4 ? Math.ceil(blocks.length / 2) - 1 : -1;
  if (midIndex >= 0 && blocks[midIndex]?.type === "heading" && midIndex + 1 < blocks.length - 1) {
    midIndex += 1;
  }

  return (
    <VStack as="section" gap={4} className={styles.contentBody}>
      {title ? <Heading level={2} color="inherit" className={styles.title}>{title}</Heading> : null}
      {blocks.map((block, index) => (
        <Fragment key={`block-wrap-${index}`}>
          {renderSingleBlock(block, index)}
          {index === midIndex ? midCta : null}
        </Fragment>
      ))}
    </VStack>
  );
}

export function ArticleFaq({ items }: { items?: StrapiFaqItem[] }) {
  if (!items || items.length === 0) return null;
  return (
    <section aria-labelledby="article-faq-title" className={styles.inquirySection}>
      <VStack gap={4} hAlign="start">
        <Heading level={2} id="article-faq-title" color="inherit" className={styles.title}>
          سؤالات متداول
        </Heading>
        {items.map((item, idx) => (
          <Card key={`faq-${idx}`} elevation="low" className={styles.inquiryCard}>
            <VStack gap={2} hAlign="start">
              <Heading level={3} color="inherit" className={styles.title}>
                {item.question}
              </Heading>
              <Text as="p" color="secondary" className={styles.preserved}>
                {item.answer}
              </Text>
            </VStack>
          </Card>
        ))}
      </VStack>
    </section>
  );
}

export function ArticleReferences({ items }: { items?: StrapiReferenceItem[] }) {
  if (!items || items.length === 0) return null;
  return (
    <section aria-labelledby="article-references-title" className={styles.inquirySection}>
      <VStack gap={3} hAlign="start">
        <Heading level={2} id="article-references-title" color="inherit" className={styles.title}>
          منابع و مراجع
        </Heading>
        <List listStyle="disc" density="compact" edge="flush">
          {items.map((ref, idx) => (
            <ListItem
              key={`ref-${idx}`}
              align="first-line"
              label={
                <Text>
                  {ref.url && isSafeHref(ref.url) ? (
                    <Link href={ref.url} target="_blank" rel="noopener noreferrer">
                      {ref.title}
                    </Link>
                  ) : (
                    ref.title
                  )}
                  {ref.publisher ? ` — ${ref.publisher}` : ""}
                </Text>
              }
            />
          ))}
        </List>
      </VStack>
    </section>
  );
}

export function ArticleRelatedLinks({ items }: { items?: StrapiRelatedLink[] }) {
  if (!items || items.length === 0) return null;
  return (
    <section aria-labelledby="article-related-links-title" className={styles.inquirySection}>
      <VStack gap={3} hAlign="start">
        <Heading level={2} id="article-related-links-title" color="inherit" className={styles.title}>
          خدمات و صفحات مرتبط
        </Heading>
        <List listStyle="disc" density="compact" edge="flush">
          {items.map((link, idx) => {
            if (!isSafeHref(link.path)) return null;
            return (
              <ListItem
                key={`rel-link-${idx}`}
                align="first-line"
                label={<Link href={link.path}>{link.label}</Link>}
              />
            );
          })}
        </List>
      </VStack>
    </section>
  );
}
