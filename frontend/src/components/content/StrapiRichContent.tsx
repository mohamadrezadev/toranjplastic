import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Link } from "@astryxdesign/core/Link";
import { List, ListItem } from "@astryxdesign/core/List";
import { Table, TableBody, TableCell, TableHeader, TableHeaderCell, TableRow } from "@astryxdesign/core/Table";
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
    <nav aria-label="فهرست مطالب" className={styles.tocSection}>
      <Card elevation="low" className={styles.tocCard}>
        <details open className={styles.tocDetails}>
          <summary className={styles.tocSummary}>
            <span id="article-toc-title">فهرست مطالب</span>
          </summary>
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
        </details>
      </Card>
    </nav>
  );
}

interface ParsedComparisonCell {
  plain: string;
  nodes: StrapiInlineNode[];
  hasLink: boolean;
}

interface ParsedComparisonTable {
  headers: string[];
  rows: ParsedComparisonCell[][];
}

function sliceInlineNodes(nodes: StrapiInlineNode[], start: number, end: number): StrapiInlineNode[] | null {
  const sliced: StrapiInlineNode[] = [];
  let cursor = 0;
  for (const node of nodes) {
    if (node.type === "text") {
      const len = node.text.length;
      const nodeStart = cursor;
      const nodeEnd = cursor + len;
      cursor = nodeEnd;
      if (nodeEnd <= start || nodeStart >= end) continue;
      const text = node.text.slice(Math.max(0, start - nodeStart), Math.min(len, end - nodeStart));
      if (text.length > 0) sliced.push({ ...node, text });
    } else if (node.type === "link") {
      const len = node.children.map((c) => c.text).join("").length;
      const nodeStart = cursor;
      const nodeEnd = cursor + len;
      cursor = nodeEnd;
      if (nodeEnd <= start || nodeStart >= end) continue;
      if (nodeStart < start || nodeEnd > end) return null;
      sliced.push(node);
    }
  }
  return sliced;
}

function parseComparisonTable(block: Extract<StrapiBlock, { type: "list" }>): ParsedComparisonTable | null {
  if (block.children.length < 2) return null;
  let expectedHeaders: string[] | null = null;
  const rows: ParsedComparisonCell[][] = [];

  for (const item of block.children) {
    if (!Array.isArray(item.children) || item.children.length === 0) return null;

    let raw = "";
    const linkRanges: Array<[number, number]> = [];
    for (const node of item.children) {
      if (node.type === "text") {
        raw += node.text;
      } else if (node.type === "link") {
        const start = raw.length;
        raw += node.children.map((c) => c.text).join("");
        linkRanges.push([start, raw.length]);
      }
    }
    if (!raw.trim()) return null;

    const overlapsLink = (start: number, end: number) =>
      linkRanges.some(([ls, le]) => start < le && end > ls);

    const segmentBounds: Array<[number, number]> = [];
    let segCursor = 0;
    for (const sepMatch of raw.matchAll(/\s+[—–]\s+/g)) {
      const matchStart = sepMatch.index ?? 0;
      const matchEnd = matchStart + sepMatch[0].length;
      if (!overlapsLink(matchStart, matchEnd)) {
        segmentBounds.push([segCursor, matchStart]);
        segCursor = matchEnd;
      }
    }
    segmentBounds.push([segCursor, raw.length]);
    if (segmentBounds.length < 2) return null;

    const headers: string[] = [];
    const cells: ParsedComparisonCell[] = [];

    for (const [rawStart, rawEnd] of segmentBounds) {
      let start = rawStart;
      let end = rawEnd;
      while (start < end && /\s/.test(raw[start])) start += 1;
      while (end > start && /\s/.test(raw[end - 1])) end -= 1;
      if (start >= end) return null;

      const segText = raw.slice(start, end);
      const match = segText.match(/^([^:：]{1,40})(:[ \t]+|：\s*)([\s\S]+)$/);
      if (!match) return null;

      const header = match[1].trim();
      const valuePlain = match[3].trim();
      if (!header || !valuePlain) return null;

      const prefixLen = match[1].length + match[2].length;
      if (overlapsLink(start, start + prefixLen)) return null;

      const valueNodes = sliceInlineNodes(item.children, start + prefixLen, end);
      if (!valueNodes || valueNodes.length === 0) return null;

      headers.push(header);
      cells.push({
        plain: valuePlain,
        nodes: valueNodes,
        hasLink: valueNodes.some((n) => n.type === "link"),
      });
    }

    if (new Set(headers).size !== headers.length) return null;

    if (!expectedHeaders) {
      expectedHeaders = headers;
    } else if (
      headers.length !== expectedHeaders.length ||
      headers.some((h, idx) => h !== expectedHeaders![idx])
    ) {
      return null;
    }
    rows.push(cells);
  }

  return expectedHeaders ? { headers: expectedHeaders, rows } : null;
}

const SHORT_LTR_CELL_PATTERN = /^[A-Za-z][A-Za-z0-9]*(?:[-./_][A-Za-z0-9]+)*$/;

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
      const comparisonTable = parseComparisonTable(block);
      if (comparisonTable) {
        return (
          <Card key={key} padding={0} elevation="low" className={styles.tableWrap}>
            <Table aria-label="جدول مقایسه فنی" density="compact" dividers="grid" isStriped>
              <TableHeader>
                <TableRow>
                  {comparisonTable.headers.map((header, colIndex) => (
                    <TableHeaderCell key={`${key}-th-${colIndex}`}>{header}</TableHeaderCell>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {comparisonTable.rows.map((row, rowIdx) => (
                  <TableRow key={`${key}-row-${rowIdx}`}>
                    {row.map((cell, cellIdx) => {
                      const isShortLtr =
                        !cell.hasLink &&
                        SHORT_LTR_CELL_PATTERN.test(cell.plain) &&
                        cell.plain.length <= 24;
                      const isPlainUnstyled = cell.nodes.every(
                        (n) =>
                          n.type === "text" &&
                          !n.bold &&
                          !n.italic &&
                          !n.underline &&
                          !n.strikethrough &&
                          !n.code,
                      );
                      const content = isPlainUnstyled
                        ? cell.plain
                        : renderInlineNodes(cell.nodes, `${key}-row-${rowIdx}-cell-${cellIdx}`);
                      return (
                        <TableCell key={`${key}-row-${rowIdx}-cell-${cellIdx}`}>
                          {isShortLtr ? (
                            <bdi dir="ltr" className={styles.ltrInline}>
                              {content}
                            </bdi>
                          ) : (
                            content
                          )}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        );
      }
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
    <VStack as="section" gap={4} aria-label={title || "متن مقاله"} className={styles.contentBody}>
      {title ? <Heading level={2} color="inherit" className={`${styles.title} ${styles.sectionTitle}`}>{title}</Heading> : null}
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
        <Heading level={2} id="article-faq-title" color="inherit" className={`${styles.title} ${styles.sectionTitle}`}>
          سؤالات متداول
        </Heading>
        <VStack gap={2} hAlign="start" className={styles.faqList}>
          {items.map((item, idx) => (
            <details key={`faq-${idx}`} open={idx === 0} className={styles.faqItem}>
              <summary className={styles.faqSummary}>{item.question}</summary>
              <Text as="p" color="secondary" className={`${styles.preserved} ${styles.faqAnswer}`}>
                {item.answer}
              </Text>
            </details>
          ))}
        </VStack>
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
