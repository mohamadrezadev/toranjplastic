import "server-only";
import { shouldProxyCmsMediaUrl, toCmsMediaProxyPath, type CmsMediaWidth } from "./cms-media";
import { PageInfo, PageResult, PublicImage } from "./public-content";

export interface StrapiCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
}

export interface StrapiTag {
  id: string;
  name: string;
  slug: string;
}

export interface StrapiAuthor {
  id: string;
  name: string;
  slug: string;
  roleTitle: string | null;
  isTechnicalReviewer: boolean;
  isOrganizational: boolean;
}

export interface StrapiFaqItem {
  question: string;
  answer: string;
}

export interface StrapiReferenceItem {
  title: string;
  url: string | null;
  publisher: string | null;
}

export interface StrapiRelatedLink {
  label: string;
  path: string;
  kind: "service" | "product" | "material";
}

export interface StrapiTextNode {
  type: "text";
  text: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strikethrough?: boolean;
  code?: boolean;
}

export interface StrapiLinkNode {
  type: "link";
  url: string;
  children: StrapiTextNode[];
}

export type StrapiInlineNode = StrapiTextNode | StrapiLinkNode;

export interface StrapiListItemNode {
  type: "list-item";
  children: StrapiInlineNode[];
}

export type StrapiBlock =
  | { type: "paragraph"; children: StrapiInlineNode[] }
  | { type: "heading"; level: 1 | 2 | 3 | 4 | 5 | 6; children: StrapiInlineNode[] }
  | { type: "list"; format: "ordered" | "unordered"; children: StrapiListItemNode[] }
  | { type: "quote"; children: StrapiInlineNode[] }
  | { type: "code"; children: StrapiTextNode[]; language?: string }
  | { type: "image"; image: { url: string; alternativeText?: string | null; width?: number; height?: number } };

export interface StrapiArticle {
  id: string;
  title: string;
  slug: string;
  summary: string | null;
  body: string;
  bodyBlocks?: StrapiBlock[] | null;
  featuredImage: PublicImage | null;
  category: StrapiCategory | null;
  tags: StrapiTag[];
  author?: StrapiAuthor | null;
  technicalReviewer?: StrapiAuthor | null;
  reviewedAt?: string | null;
  faq?: StrapiFaqItem[];
  references?: StrapiReferenceItem[];
  relatedLinks?: StrapiRelatedLink[];
  metaTitle: string | null;
  metaDescription: string | null;
  canonicalUrl: string | null;
  publishedAt: string;
  updatedAt?: string;
}

export type StrapiErrorKind = "not_found" | "upstream" | "invalid_response";

export class StrapiContentError extends Error {
  constructor(public readonly kind: StrapiErrorKind, public readonly status?: number) {
    super(kind === "not_found" ? "Strapi article was not found" : "Strapi CMS is unavailable");
    this.name = "StrapiContentError";
  }
}

export function isStrapiNotFoundError(error: unknown): boolean {
  return error instanceof StrapiContentError && error.kind === "not_found";
}

function getStrapiBaseUrl(): string {
  const url = process.env.STRAPI_API_URL ?? process.env.STRAPI_URL ?? "http://localhost:1337";
  const normalized = url.replace(/\/$/, "");
  return normalized.endsWith("/api") ? normalized.slice(0, -4) : normalized;
}

function getStrapiTimeoutMs(): number {
  const parsed = Number(process.env.STRAPI_TIMEOUT_MS);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 5000;
}

function getStrapiMediaOrigin(): string {
  const mediaOrigin = process.env.STRAPI_MEDIA_ORIGIN ?? process.env.STRAPI_URL ?? process.env.STRAPI_API_URL ?? "http://localhost:1337";
  const normalized = mediaOrigin.replace(/\/$/, "");
  return normalized.endsWith("/api") ? normalized.slice(0, -4) : normalized;
}

function getAuthHeaders(): HeadersInit {
  const headers: Record<string, string> = {
    Accept: "application/json",
  };
  const token = process.env.STRAPI_API_TOKEN;
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
}

function formatImageUrl(rawUrl: string, apiOrigin: string, width?: CmsMediaWidth): string {
  const resolved =
    rawUrl.startsWith("http://") || rawUrl.startsWith("https://")
      ? rawUrl
      : `${apiOrigin}${rawUrl.startsWith("/") ? "" : "/"}${rawUrl}`;
  return shouldProxyCmsMediaUrl(resolved) ? toCmsMediaProxyPath(resolved, width) : resolved;
}

function pickFormatUrl(formats: unknown): string | null {
  if (!formats || typeof formats !== "object" || Array.isArray(formats)) return null;
  const record = formats as Record<string, unknown>;
  for (const key of ["medium", "small"] as const) {
    const entry = record[key];
    if (entry && typeof entry === "object" && !Array.isArray(entry)) {
      const url = (entry as Record<string, unknown>).url;
      if (typeof url === "string" && url) return url;
    }
  }
  return null;
}

function mapImage(raw: unknown, apiOrigin: string): PublicImage | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const record = raw as Record<string, unknown>;
  if (typeof record.url !== "string" || !record.url) return null;

  const url = formatImageUrl(record.url, apiOrigin);
  const formatUrl = pickFormatUrl(record.formats);
  const thumbnailUrl = formatUrl
    ? formatImageUrl(formatUrl, apiOrigin, 600)
    : url.startsWith("/api/cms-media?")
      ? formatImageUrl(record.url, apiOrigin, 600)
      : undefined;

  return {
    url,
    ...(thumbnailUrl ? { thumbnailUrl } : {}),
    alt: typeof record.alternativeText === "string" && record.alternativeText ? record.alternativeText : (typeof record.name === "string" ? record.name : ""),
    ...(typeof record.width === "number" ? { width: record.width } : {}),
    ...(typeof record.height === "number" ? { height: record.height } : {}),
  };
}

function mapCategory(raw: unknown): StrapiCategory | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const record = raw as Record<string, unknown>;
  const slug = typeof record.slug === "string" ? record.slug : "";
  const name = typeof record.name === "string" ? record.name : "";
  if (!slug || !name) return null;

  return {
    id: String(record.documentId || record.id || slug),
    name,
    slug,
    description: typeof record.description === "string" ? record.description : null,
  };
}

function mapTag(raw: unknown): StrapiTag | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const record = raw as Record<string, unknown>;
  const slug = typeof record.slug === "string" ? record.slug : "";
  const name = typeof record.name === "string" ? record.name : "";
  if (!slug || !name) return null;

  return {
    id: String(record.documentId || record.id || slug),
    name,
    slug,
  };
}

function mapAuthor(raw: unknown): StrapiAuthor | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const record = raw as Record<string, unknown>;
  const name = typeof record.name === "string" ? record.name.trim() : "";
  const slug = typeof record.slug === "string" ? record.slug : "";
  if (!name) return null;

  return {
    id: String(record.documentId || record.id || slug || name),
    name,
    slug: slug || name,
    roleTitle: typeof record.roleTitle === "string" ? record.roleTitle : null,
    isTechnicalReviewer: Boolean(record.isTechnicalReviewer),
    isOrganizational: Boolean(record.isOrganizational),
  };
}

function mapFaqItems(raw: unknown): StrapiFaqItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const r = item as Record<string, unknown>;
      const question = typeof r.question === "string" ? r.question.trim() : "";
      const answer = typeof r.answer === "string" ? r.answer.trim() : "";
      return question && answer ? { question, answer } : null;
    })
    .filter(Boolean) as StrapiFaqItem[];
}

function mapReferences(raw: unknown): StrapiReferenceItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const r = item as Record<string, unknown>;
      const title = typeof r.title === "string" ? r.title.trim() : "";
      if (!title) return null;
      return {
        title,
        url: typeof r.url === "string" && r.url.trim() ? r.url.trim() : null,
        publisher: typeof r.publisher === "string" && r.publisher.trim() ? r.publisher.trim() : null,
      };
    })
    .filter(Boolean) as StrapiReferenceItem[];
}

function mapRelatedLinks(raw: unknown): StrapiRelatedLink[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const r = item as Record<string, unknown>;
      const label = typeof r.label === "string" ? r.label.trim() : "";
      const path = typeof r.path === "string" ? r.path.trim() : "";
      const kind = r.kind === "product" || r.kind === "material" ? r.kind : "service";
      return label && path ? { label, path, kind } : null;
    })
    .filter(Boolean) as StrapiRelatedLink[];
}

function mapBodyBlocks(rawBody: unknown, apiOrigin: string): StrapiBlock[] | null {
  if (!Array.isArray(rawBody)) return null;
  return (rawBody as StrapiBlock[]).map((block) => {
    if (block && block.type === "image" && block.image && typeof block.image.url === "string" && block.image.url) {
      return {
        ...block,
        image: {
          ...block.image,
          url: formatImageUrl(block.image.url, apiOrigin),
        },
      };
    }
    return block;
  });
}

function mapArticle(raw: unknown, apiOrigin: string): StrapiArticle | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const record = raw as Record<string, unknown>;
  const title = typeof record.title === "string" ? record.title : "";
  const slug = typeof record.slug === "string" ? record.slug : "";
  if (!title || !slug) return null;

  const seo = record.seo && typeof record.seo === "object" ? (record.seo as Record<string, unknown>) : null;
  const bodyBlocks = mapBodyBlocks(record.body, apiOrigin);
  const body = typeof record.body === "string" ? record.body : "";

  return {
    id: String(record.documentId || record.id || slug),
    title,
    slug,
    summary: typeof record.summary === "string" ? record.summary : null,
    body,
    bodyBlocks,
    featuredImage: mapImage(record.featuredImage, apiOrigin),
    category: mapCategory(record.category),
    tags: Array.isArray(record.tags) ? (record.tags.map(mapTag).filter(Boolean) as StrapiTag[]) : [],
    author: mapAuthor(record.author),
    technicalReviewer: mapAuthor(record.technicalReviewer),
    reviewedAt: typeof record.reviewedAt === "string" ? record.reviewedAt : null,
    faq: mapFaqItems(record.faq),
    references: mapReferences(record.references),
    relatedLinks: mapRelatedLinks(record.relatedLinks),
    metaTitle: typeof seo?.metaTitle === "string" ? seo.metaTitle : null,
    metaDescription: typeof seo?.metaDescription === "string" ? seo.metaDescription : null,
    canonicalUrl: typeof seo?.canonicalURL === "string" ? seo.canonicalURL : null,
    publishedAt: typeof record.publishedAt === "string" ? record.publishedAt : "1970-01-01T00:00:00.000Z",
    updatedAt: typeof record.updatedAt === "string" ? record.updatedAt : (typeof record.publishedAt === "string" ? record.publishedAt : "1970-01-01T00:00:00.000Z"),
  };
}

async function fetchFromStrapi<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const baseUrl = getStrapiBaseUrl();
  const url = `${baseUrl}${endpoint.startsWith("/") ? "" : "/"}${endpoint}`;
  const method = (options?.method ?? "GET").toUpperCase();
  const maxAttempts = method === "GET" ? 2 : 1;

  let response: Response | undefined;
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const timeoutMs = getStrapiTimeoutMs();
    const signal = options?.signal ?? AbortSignal.timeout(timeoutMs);
    try {
      response = await fetch(url, {
        ...options,
        signal,
        headers: {
          ...getAuthHeaders(),
          ...(options?.headers || {}),
        },
        next: {
          revalidate: 3600,
          tags: ["strapi-articles"],
          ...(options?.next || {}),
        },
      });
      if (response.status < 500 || attempt === maxAttempts) {
        break;
      }
    } catch (error) {
      lastError = error;
      if (attempt === maxAttempts) {
        throw new StrapiContentError("upstream");
      }
    }
    await new Promise((resolve) => setTimeout(resolve, 150));
  }

  if (!response) {
    void lastError;
    throw new StrapiContentError("upstream");
  }

  if (response.status === 404) {
    throw new StrapiContentError("not_found", 404);
  }

  if (!response.ok) {
    throw new StrapiContentError("upstream", response.status);
  }

  try {
    return (await response.json()) as T;
  } catch {
    throw new StrapiContentError("invalid_response", response.status);
  }
}

export async function listStrapiArticles({
  page = 1,
  pageSize = 12,
  categorySlug,
  q,
}: {
  page?: number;
  pageSize?: number;
  categorySlug?: string;
  q?: string;
} = {}): Promise<PageResult<StrapiArticle>> {
  const safePage = Number.isSafeInteger(page) && page > 0 ? page : 1;
  const safePageSize = Number.isSafeInteger(pageSize) && pageSize > 0 ? pageSize : 12;

  const params = new URLSearchParams();
  params.set("populate[featuredImage]", "true");
  params.set("populate[category]", "true");
  params.set("populate[tags]", "true");
  params.set("populate[seo]", "true");
  params.set("sort[0]", "publishedAt:desc");
  params.set("pagination[page]", String(safePage));
  params.set("pagination[pageSize]", String(safePageSize));

  if (categorySlug) {
    params.set("filters[category][slug][$eq]", categorySlug);
  }
  if (q?.trim()) {
    const term = q.trim();
    params.set("filters[$or][0][title][$containsi]", term);
    params.set("filters[$or][1][summary][$containsi]", term);
  }

  const payload = await fetchFromStrapi<{
    data: unknown[];
    meta?: {
      pagination?: {
        page: number;
        pageSize: number;
        pageCount: number;
        total: number;
      };
    };
  }>(`/api/articles?${params.toString()}`);

  const mediaOrigin = getStrapiMediaOrigin();
  const items = Array.isArray(payload.data)
    ? (payload.data.map((item) => mapArticle(item, mediaOrigin)).filter(Boolean) as StrapiArticle[])
    : [];

  const pagination = payload.meta?.pagination;
  const pageInfo: PageInfo = {
    page: pagination?.page ?? safePage,
    pageSize: pagination?.pageSize ?? safePageSize,
    total: pagination?.total ?? items.length,
    totalPages: pagination?.pageCount ?? 1,
  };

  return { items, pageInfo };
}

export async function getStrapiArticle(slug: string): Promise<StrapiArticle> {
  if (!slug) throw new StrapiContentError("not_found", 404);

  const params = new URLSearchParams();
  params.set("filters[slug][$eq]", slug);
  params.set("populate[featuredImage]", "true");
  params.set("populate[category]", "true");
  params.set("populate[tags]", "true");
  params.set("populate[seo]", "true");
  params.set("populate[author]", "true");
  params.set("populate[technicalReviewer]", "true");
  params.set("populate[faq]", "true");
  params.set("populate[references]", "true");
  params.set("populate[relatedLinks]", "true");

  const payload = await fetchFromStrapi<{
    data: unknown[];
  }>(`/api/articles?${params.toString()}`);

  if (!Array.isArray(payload.data) || payload.data.length === 0) {
    throw new StrapiContentError("not_found", 404);
  }

  const mediaOrigin = getStrapiMediaOrigin();
  const article = mapArticle(payload.data[0], mediaOrigin);
  if (!article) {
    throw new StrapiContentError("invalid_response");
  }

  return article;
}

export async function listStrapiCategories(): Promise<StrapiCategory[]> {
  const params = new URLSearchParams();
  params.set("sort[0]", "name:asc");
  params.set("pagination[pageSize]", "100");

  const payload = await fetchFromStrapi<{
    data: unknown[];
  }>(`/api/categories?${params.toString()}`);

  if (!Array.isArray(payload.data)) return [];
  return payload.data.map(mapCategory).filter(Boolean) as StrapiCategory[];
}

export async function getStrapiCategory(slug: string): Promise<StrapiCategory> {
  if (!slug) throw new StrapiContentError("not_found", 404);

  const params = new URLSearchParams();
  params.set("filters[slug][$eq]", slug);

  const payload = await fetchFromStrapi<{
    data: unknown[];
  }>(`/api/categories?${params.toString()}`);

  if (!Array.isArray(payload.data) || payload.data.length === 0) {
    throw new StrapiContentError("not_found", 404);
  }

  const cat = mapCategory(payload.data[0]);
  if (!cat) throw new StrapiContentError("not_found", 404);
  return cat;
}

export async function getRelatedStrapiArticles(
  slug: string,
  categorySlug?: string | null,
  tags: StrapiTag[] = [],
  limit = 3,
): Promise<StrapiArticle[]> {
  const params = new URLSearchParams();
  params.set("populate[featuredImage]", "true");
  params.set("populate[category]", "true");
  params.set("populate[tags]", "true");
  params.set("populate[seo]", "true");
  params.set("sort[0]", "publishedAt:desc");
  params.set("pagination[pageSize]", String(limit + 1));
  params.set("filters[slug][$ne]", slug);

  if (categorySlug) {
    params.set("filters[category][slug][$eq]", categorySlug);
  } else if (tags.length > 0) {
    tags.forEach((t, index) => {
      params.set(`filters[tags][slug][$in][${index}]`, t.slug);
    });
  }

  try {
    const payload = await fetchFromStrapi<{
      data: unknown[];
    }>(`/api/articles?${params.toString()}`);

    const mediaOrigin = getStrapiMediaOrigin();
    const articles = Array.isArray(payload.data)
      ? (payload.data.map((item) => mapArticle(item, mediaOrigin)).filter(Boolean) as StrapiArticle[])
      : [];

    return articles.slice(0, limit);
  } catch {
    return [];
  }
}

export async function getAllStrapiArticlesForSitemap(): Promise<Array<{ slug: string; updatedAt: string }>> {
  try {
    const params = new URLSearchParams();
    params.set("fields[0]", "slug");
    params.set("fields[1]", "updatedAt");
    params.set("fields[2]", "publishedAt");
    params.set("pagination[pageSize]", "1000");

    const payload = await fetchFromStrapi<{
      data: Array<{ slug?: string; updatedAt?: string; publishedAt?: string }>;
    }>(`/api/articles?${params.toString()}`);

    if (!Array.isArray(payload.data)) return [];
    return payload.data
      .filter((item) => typeof item.slug === "string" && Boolean(item.slug))
      .map((item) => ({
        slug: item.slug as string,
        updatedAt: item.updatedAt || item.publishedAt || "1970-01-01T00:00:00.000Z",
      }));
  } catch {
    return [];
  }
}

export async function getAllStrapiCategoriesForSitemap(): Promise<Array<{ slug: string; updatedAt: string }>> {
  try {
    const params = new URLSearchParams();
    params.set("fields[0]", "slug");
    params.set("fields[1]", "updatedAt");
    params.set("pagination[pageSize]", "1000");

    const payload = await fetchFromStrapi<{
      data: Array<{ slug?: string; updatedAt?: string }>;
    }>(`/api/categories?${params.toString()}`);

    if (!Array.isArray(payload.data)) return [];
    return payload.data
      .filter((item) => typeof item.slug === "string" && Boolean(item.slug))
      .map((item) => ({
        slug: item.slug as string,
        updatedAt: item.updatedAt || "1970-01-01T00:00:00.000Z",
      }));
  } catch {
    return [];
  }
}
