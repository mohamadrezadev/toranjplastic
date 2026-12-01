import { z } from "zod";

export type FetchLike = typeof fetch;

export interface StrapiMcpConfig {
  strapiBaseUrl: string;
  siteBaseUrl: string;
  apiToken?: string;
  fetchFn?: FetchLike;
}

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const SeoSchema = z
  .object({
    metaTitle: z.string().trim().min(1).max(160).optional(),
    metaDescription: z.string().trim().min(1).max(320).optional(),
  })
  .optional();

const CreateArticleInputSchema = z.object({
  title: z.string().trim().min(3, "عنوان مقاله باید حداقل ۳ کاراکتر باشد.").max(200, "عنوان مقاله نباید بیشتر از ۲۰۰ کاراکتر باشد."),
  slug: z.string().trim().regex(SLUG_REGEX, "نامک (slug) باید فقط شامل حروف کوچک انگلیسی، عدد و خط تیره (-) باشد."),
  summary: z.string().trim().min(10, "خلاصه مقاله باید حداقل ۱۰ کاراکتر باشد."),
  body: z.string().trim().min(20, "متن مقاله باید حداقل ۲۰ کاراکتر باشد."),
  categoryDocumentId: z.string().trim().min(1, "شناسه دسته‌بندی (categoryDocumentId) الزامی است."),
  tagDocumentIds: z.array(z.string().trim().min(1)).optional(),
  status: z.enum(["draft", "published"]).optional(),
  seo: SeoSchema,
});

const UpdateArticleDraftInputSchema = z.object({
  documentId: z.string().trim().min(1, "شناسه documentId الزامی است."),
  title: z.string().trim().min(3).max(200).optional(),
  slug: z.string().trim().regex(SLUG_REGEX, "نامک (slug) باید فقط شامل حروف کوچک انگلیسی، عدد و خط تیره (-) باشد.").optional(),
  summary: z.string().trim().min(10).optional(),
  body: z.string().trim().min(20).optional(),
  categoryDocumentId: z.string().trim().min(1).optional(),
  tagDocumentIds: z.array(z.string().trim().min(1)).optional(),
  seo: SeoSchema,
});

const PublishArticleInputSchema = z.object({
  documentId: z.string().trim().min(1, "شناسه documentId الزامی است."),
  confirmHumanApproval: z.boolean().optional(),
});

const DeleteArticleInputSchema = z.object({
  documentId: z.string().trim().min(1, "شناسه documentId الزامی است."),
  confirmDelete: z.boolean().optional(),
});

export function normalizeBaseUrl(rawUrl: string | undefined, fallback: string, stripApiSuffix = false): string {
  const candidate = (rawUrl || fallback).trim();
  const parsed = new URL(candidate);
  let normalized = parsed.origin + parsed.pathname.replace(/\/+$/, "");
  if (stripApiSuffix && normalized.endsWith("/api")) {
    normalized = normalized.slice(0, -4);
  }
  return normalized.replace(/\/+$/, "");
}

export function buildArticleUrl(siteBaseUrl: string, slug: string): string {
  const base = siteBaseUrl.replace(/\/+$/, "");
  return `${base}/articles/${encodeURIComponent(slug)}`;
}

export const STRAPI_MCP_TOOLS = [
  {
    name: "strapi_list_categories",
    description: "دریافت لیست دسته‌بندی‌های موجود در تحریریه استراپی ترنج پلاستیک برای تخصیص به مقاله جدید.",
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
  {
    name: "strapi_list_tags",
    description: "دریافت لیست برچسب‌ها (تگ‌های موضوعی) موجود در سامانه.",
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
  {
    name: "strapi_search_articles",
    description: "جستجو و بررسی مقالات موجود در عنوان، خلاصه و نامک برای جلوگیری از تولید محتوای تکراری.",
    inputSchema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "کلمه کلیدی یا عبارت مورد نظر برای جستجو در عنوان، خلاصه یا نامک مقالات",
        },
        limit: {
          type: "number",
          description: "حداکثر تعداد نتایج (پیش‌فرض ۱۰)",
        },
      },
    },
  },
  {
    name: "strapi_create_article",
    description: "ایجاد پیش‌نویس مقاله جدید (draft) در Strapi. انتشار مستقیم مجاز نیست و باید پس از بازبینی انسانی با ابزار strapi_publish_article انجام شود.",
    inputSchema: {
      type: "object",
      required: ["title", "slug", "summary", "body", "categoryDocumentId"],
      properties: {
        title: {
          type: "string",
          description: "عنوان دقیق و تخصصی مقاله به زبان فارسی (۳ تا ۲۰۰ کاراکتر)",
        },
        slug: {
          type: "string",
          description: "نامک انگلیسی یکتا و سئومحور با حروف کوچک، عدد و خط تیره (مثال: pp-vs-pe-injection-molding)",
        },
        summary: {
          type: "string",
          description: "خلاصه مقاله در ۱ تا ۳ جمله (حداقل ۱۰ کاراکتر)",
        },
        body: {
          type: "string",
          description: "متن کامل مقاله با ساختار فنی معتبر",
        },
        categoryDocumentId: {
          type: "string",
          description: "شناسه documentId دسته‌بندی مرتبط (دریافت‌شده از strapi_list_categories)",
        },
        tagDocumentIds: {
          type: "array",
          items: { type: "string" },
          description: "آرایه‌ای از شناسه‌های documentId برچسب‌های مرتبط",
        },
        status: {
          type: "string",
          enum: ["draft"],
          description: "فقط draft مجاز است؛ پیش‌فرض همیشه draft می‌باشد.",
          default: "draft",
        },
        seo: {
          type: "object",
          properties: {
            metaTitle: {
              type: "string",
              description: "عنوان اختصاصی سئو (حداکثر ۱۶۰ کاراکتر)",
            },
            metaDescription: {
              type: "string",
              description: "توضیحات متا برای نتایج جستجو (حداکثر ۳۲۰ کاراکتر)",
            },
          },
        },
      },
    },
  },
  {
    name: "strapi_update_article_draft",
    description: "ویرایش پیش‌نویس مقاله موجود در Strapi بدون انتشار نهایی.",
    inputSchema: {
      type: "object",
      required: ["documentId"],
      properties: {
        documentId: {
          type: "string",
          description: "شناسه documentId مقاله پیش‌نویس",
        },
        title: { type: "string" },
        slug: { type: "string" },
        summary: { type: "string" },
        body: { type: "string" },
        categoryDocumentId: { type: "string" },
        tagDocumentIds: { type: "array", items: { type: "string" } },
        seo: {
          type: "object",
          properties: {
            metaTitle: { type: "string" },
            metaDescription: { type: "string" },
          },
        },
      },
    },
  },
  {
    name: "strapi_publish_article",
    description: "انتشار نهایی مقاله در Strapi. فقط پس از تأیید صریح انسانی (confirmHumanApproval: true) قابل اجراست.",
    inputSchema: {
      type: "object",
      required: ["documentId", "confirmHumanApproval"],
      properties: {
        documentId: {
          type: "string",
          description: "شناسه documentId مقاله برای انتشار",
        },
        confirmHumanApproval: {
          type: "boolean",
          description: "باید به صراحت true باشد و نشان‌دهنده تأیید انسانی برای انتشار باشد.",
        },
      },
    },
  },
  {
    name: "strapi_delete_article",
    description: "حذف مقاله با شناسه documentId. در گردش کار عادی مجاز نیست و نیازمند تأیید صریح (confirmDelete: true) است.",
    inputSchema: {
      type: "object",
      required: ["documentId", "confirmDelete"],
      properties: {
        documentId: {
          type: "string",
          description: "شناسه documentId مقاله مورد نظر برای حذف",
        },
        confirmDelete: {
          type: "boolean",
          description: "باید به صراحت true باشد تا حذف انجام شود.",
        },
      },
    },
  },
] as const;

export function createStrapiMcpHandlers(config: StrapiMcpConfig) {
  const strapiBaseUrl = normalizeBaseUrl(config.strapiBaseUrl, "http://localhost:1337", true);
  const siteBaseUrl = normalizeBaseUrl(config.siteBaseUrl, "http://localhost:3000", false);
  const fetchFn = config.fetchFn ?? fetch;

  async function strapiFetch(endpoint: string, options: RequestInit = {}) {
    const url = `${strapiBaseUrl}${endpoint.startsWith("/") ? "" : "/"}${endpoint}`;
    const headers: Record<string, string> = {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...((options.headers as Record<string, string>) || {}),
    };

    if (config.apiToken && config.apiToken.trim()) {
      headers["Authorization"] = `Bearer ${config.apiToken.trim()}`;
    }

    const response = await fetchFn(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Strapi request failed (${response.status}): ${errorText}`);
    }

    if (response.status === 204) return null;
    return response.json();
  }

  async function ensureUniqueSlug(slug: string, excludeDocumentId?: string) {
    const encodedSlug = encodeURIComponent(slug);
    const [publishedRes, draftRes] = await Promise.all([
      strapiFetch(`/api/articles?filters[slug][$eq]=${encodedSlug}&pagination[pageSize]=5`),
      strapiFetch(`/api/articles?filters[slug][$eq]=${encodedSlug}&status=draft&pagination[pageSize]=5`),
    ]);

    const existing = [...(publishedRes?.data || []), ...(draftRes?.data || [])];
    const conflict = existing.find((item: any) => !excludeDocumentId || item.documentId !== excludeDocumentId);
    if (conflict) {
      throw new Error(`نامک "${slug}" قبلاً برای مقاله دیگری ثبت شده است.`);
    }
  }

  async function handleToolCall(name: string, args: unknown) {
    try {
      switch (name) {
        case "strapi_list_categories": {
          const payload = await strapiFetch("/api/categories?populate=*");
          const categories = (payload?.data || []).map((cat: any) => ({
            documentId: cat.documentId,
            name: cat.name,
            slug: cat.slug,
            description: cat.description,
          }));
          return {
            content: [{ type: "text" as const, text: JSON.stringify(categories, null, 2) }],
          };
        }

        case "strapi_list_tags": {
          const payload = await strapiFetch("/api/tags?populate=*");
          const tags = (payload?.data || []).map((tag: any) => ({
            documentId: tag.documentId,
            name: tag.name,
            slug: tag.slug,
          }));
          return {
            content: [{ type: "text" as const, text: JSON.stringify(tags, null, 2) }],
          };
        }

        case "strapi_search_articles": {
          const rawQuery = typeof (args as any)?.query === "string" ? (args as any).query.trim() : "";
          const rawLimit = Number((args as any)?.limit);
          const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(Math.floor(rawLimit), 50) : 10;

          let endpoint = `/api/articles?populate=*&pagination[pageSize]=${limit}&sort[0]=publishedAt:desc`;
          if (rawQuery) {
            const encoded = encodeURIComponent(rawQuery);
            endpoint += `&filters[$or][0][title][$containsi]=${encoded}`;
            endpoint += `&filters[$or][1][summary][$containsi]=${encoded}`;
            endpoint += `&filters[$or][2][slug][$containsi]=${encoded}`;
          }

          const payload = await strapiFetch(endpoint);
          const articles = (payload?.data || []).map((art: any) => ({
            documentId: art.documentId,
            title: art.title,
            slug: art.slug,
            summary: art.summary,
            publishedAt: art.publishedAt,
            category: art.category ? art.category.name : null,
            url: buildArticleUrl(siteBaseUrl, art.slug),
          }));

          return {
            content: [{ type: "text" as const, text: JSON.stringify(articles, null, 2) }],
          };
        }

        case "strapi_create_article": {
          const parsed = CreateArticleInputSchema.safeParse(args);
          if (!parsed.success) {
            throw new Error(parsed.error.issues.map((issue) => issue.message).join(" | "));
          }

          const { title, slug, summary, body, categoryDocumentId, tagDocumentIds, status, seo } = parsed.data;
          if (status === "published") {
            throw new Error("انتشار مستقیم در strapi_create_article مجاز نیست. ابتدا پیش‌نویس (draft) بسازید و پس از تأیید انسانی از strapi_publish_article استفاده کنید.");
          }

          await ensureUniqueSlug(slug);

          const payload: Record<string, any> = {
            data: {
              title,
              slug,
              summary,
              body,
              category: categoryDocumentId,
              tags: Array.isArray(tagDocumentIds) ? tagDocumentIds : [],
              publishedAt: null,
            },
          };

          if (seo) {
            payload.data.seo = {
              metaTitle: seo.metaTitle || `${title} | ترنج پلاستیک`.slice(0, 160),
              metaDescription: seo.metaDescription || summary.slice(0, 320),
            };
          }

          const res = await strapiFetch("/api/articles?populate=*&status=draft", {
            method: "POST",
            body: JSON.stringify(payload),
          });

          const created = res.data;
          const resultInfo = {
            success: true,
            message: "پیش‌نویس مقاله با موفقیت ثبت شد (در انتظار بازبینی و تأیید انسانی برای انتشار).",
            documentId: created.documentId,
            title: created.title,
            slug: created.slug,
            status: "draft",
            liveUrl: buildArticleUrl(siteBaseUrl, created.slug),
          };

          return {
            content: [{ type: "text" as const, text: JSON.stringify(resultInfo, null, 2) }],
          };
        }

        case "strapi_update_article_draft": {
          const parsed = UpdateArticleDraftInputSchema.safeParse(args);
          if (!parsed.success) {
            throw new Error(parsed.error.issues.map((issue) => issue.message).join(" | "));
          }

          const { documentId, title, slug, summary, body, categoryDocumentId, tagDocumentIds, seo } = parsed.data;
          if (slug) {
            await ensureUniqueSlug(slug, documentId);
          }

          const data: Record<string, any> = {};
          if (title !== undefined) data.title = title;
          if (slug !== undefined) data.slug = slug;
          if (summary !== undefined) data.summary = summary;
          if (body !== undefined) data.body = body;
          if (categoryDocumentId !== undefined) data.category = categoryDocumentId;
          if (tagDocumentIds !== undefined) data.tags = tagDocumentIds;
          if (seo !== undefined) {
            data.seo = {
              ...(seo.metaTitle !== undefined ? { metaTitle: seo.metaTitle } : {}),
              ...(seo.metaDescription !== undefined ? { metaDescription: seo.metaDescription } : {}),
            };
          }

          if (Object.keys(data).length === 0) {
            throw new Error("حداقل یک فیلد برای ویرایش پیش‌نویس باید ارسال شود.");
          }

          const res = await strapiFetch(`/api/articles/${encodeURIComponent(documentId)}?populate=*&status=draft`, {
            method: "PUT",
            body: JSON.stringify({ data }),
          });

          const updated = res.data;
          return {
            content: [
              {
                type: "text" as const,
                text: JSON.stringify(
                  {
                    success: true,
                    message: "پیش‌نویس مقاله با موفقیت به‌روزرسانی شد.",
                    documentId: updated.documentId,
                    title: updated.title,
                    slug: updated.slug,
                    status: "draft",
                    liveUrl: buildArticleUrl(siteBaseUrl, updated.slug),
                  },
                  null,
                  2
                ),
              },
            ],
          };
        }

        case "strapi_publish_article": {
          const parsed = PublishArticleInputSchema.safeParse(args);
          if (!parsed.success) {
            throw new Error(parsed.error.issues.map((issue) => issue.message).join(" | "));
          }

          if (parsed.data.confirmHumanApproval !== true) {
            throw new Error("انتشار مقاله نیازمند تأیید صریح انسانی است (confirmHumanApproval: true).");
          }

          const res = await strapiFetch(`/api/articles/${encodeURIComponent(parsed.data.documentId)}?populate=*`, {
            method: "PUT",
            body: JSON.stringify({
              data: {
                publishedAt: new Date().toISOString(),
              },
            }),
          });

          const published = res.data;
          return {
            content: [
              {
                type: "text" as const,
                text: JSON.stringify(
                  {
                    success: true,
                    message: "مقاله با تأیید انسانی منتشر شد.",
                    documentId: published.documentId,
                    title: published.title,
                    slug: published.slug,
                    status: "published",
                    liveUrl: buildArticleUrl(siteBaseUrl, published.slug),
                  },
                  null,
                  2
                ),
              },
            ],
          };
        }

        case "strapi_delete_article": {
          const parsed = DeleteArticleInputSchema.safeParse(args);
          if (!parsed.success) {
            throw new Error(parsed.error.issues.map((issue) => issue.message).join(" | "));
          }

          if (parsed.data.confirmDelete !== true) {
            throw new Error("حذف مقاله در گردش کار عادی مجاز نیست و نیازمند تأیید صریح است (confirmDelete: true).");
          }

          await strapiFetch(`/api/articles/${encodeURIComponent(parsed.data.documentId)}`, {
            method: "DELETE",
          });

          return {
            content: [
              {
                type: "text" as const,
                text: JSON.stringify(
                  {
                    success: true,
                    message: `مقاله با شناسه ${parsed.data.documentId} حذف شد.`,
                  },
                  null,
                  2
                ),
              },
            ],
          };
        }

        default:
          throw new Error(`ابزار ناشناخته: ${name}`);
      }
    } catch (error: any) {
      return {
        isError: true,
        content: [{ type: "text" as const, text: `خطا در اجرای ابزار Strapi: ${error.message || String(error)}` }],
      };
    }
  }

  return {
    strapiBaseUrl,
    siteBaseUrl,
    handleToolCall,
  };
}
