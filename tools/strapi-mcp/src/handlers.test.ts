import test from "node:test";
import assert from "node:assert/strict";
import { createStrapiMcpHandlers } from "./handlers.js";

function mockJsonResponse(body: unknown, status = 200): Response {
  return new Response(status === 204 ? null : JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

test("strapi_create_article defaults to draft and uses configured siteBaseUrl", async () => {
  const calls: Array<{ url: string; method: string; body?: string }> = [];

  const { handleToolCall } = createStrapiMcpHandlers({
    strapiBaseUrl: "https://cms.toranjplastic.com/api/",
    siteBaseUrl: "https://toranjplastic.com/",
    apiToken: "secret-token",
    fetchFn: async (input, init) => {
      const url = String(input);
      const method = init?.method || "GET";
      calls.push({ url, method, body: init?.body ? String(init.body) : undefined });

      if (method === "GET" && url.includes("filters[slug][$eq]=pp-vs-pe")) {
        return mockJsonResponse({ data: [] });
      }
      if (method === "POST") {
        return mockJsonResponse({
          data: {
            documentId: "art-1",
            title: "مقایسه PP و PE در تزریق پلاستیک",
            slug: "pp-vs-pe",
          },
        });
      }
      throw new Error(`Unexpected fetch: ${method} ${url}`);
    },
  });

  const result = await handleToolCall("strapi_create_article", {
    title: "مقایسه PP و PE در تزریق پلاستیک",
    slug: "pp-vs-pe",
    summary: "بررسی تفاوت‌های پلی‌پروپیلن و پلی‌اتیلن در فرایند تزریق پلاستیک صنعتی.",
    body: "## مقدمه\nاین مقاله به بررسی دقیق تفاوت‌های PP و PE می‌پردازد.",
    categoryDocumentId: "cat-1",
  });

  assert.equal((result as any).isError, undefined);
  const parsed = JSON.parse(result.content[0].text);
  assert.equal(parsed.status, "draft");
  assert.equal(parsed.liveUrl, "https://toranjplastic.com/articles/pp-vs-pe");

  const postCall = calls.find((c) => c.method === "POST");
  assert.ok(postCall);
  assert.ok(postCall.url.startsWith("https://cms.toranjplastic.com/api/articles"));
  const sentPayload = JSON.parse(postCall.body!);
  assert.equal(sentPayload.data.publishedAt, null);
});

test("strapi_create_article rejects direct publish status", async () => {
  let fetched = false;
  const { handleToolCall } = createStrapiMcpHandlers({
    strapiBaseUrl: "http://localhost:1337",
    siteBaseUrl: "https://toranjplastic.com",
    fetchFn: async () => {
      fetched = true;
      return mockJsonResponse({ data: [] });
    },
  });

  const result = await handleToolCall("strapi_create_article", {
    title: "مقاله تستی",
    slug: "test-article",
    summary: "خلاصه معتبر برای مقاله تستی صنعتی ترنج پلاستیک.",
    body: "متن کامل مقاله تستی برای بررسی عدم انتشار مستقیم.",
    categoryDocumentId: "cat-1",
    status: "published",
  });

  assert.equal(result.isError, true);
  assert.equal(fetched, false);
});

test("strapi_create_article validates slug format and uniqueness", async () => {
  const { handleToolCall } = createStrapiMcpHandlers({
    strapiBaseUrl: "http://localhost:1337",
    siteBaseUrl: "https://toranjplastic.com",
    fetchFn: async () => mockJsonResponse({ data: [{ documentId: "existing-1", slug: "existing-slug" }] }),
  });

  const invalidSlug = await handleToolCall("strapi_create_article", {
    title: "مقاله با اسلاگ نامعتبر",
    slug: "Invalid Slug!",
    summary: "خلاصه معتبر برای تست ولیدیشن نامک مقاله.",
    body: "متن کامل مقاله با طول کافی برای تست ولیدیشن.",
    categoryDocumentId: "cat-1",
  });
  assert.equal(invalidSlug.isError, true);

  const duplicateSlug = await handleToolCall("strapi_create_article", {
    title: "مقاله تکراری",
    slug: "existing-slug",
    summary: "خلاصه معتبر برای تست یکتایی نامک مقاله.",
    body: "متن کامل مقاله با طول کافی برای تست یکتایی نامک.",
    categoryDocumentId: "cat-1",
  });
  assert.equal(duplicateSlug.isError, true);
  assert.match(duplicateSlug.content[0].text, /قبلاً/);
});

test("strapi_update_article_draft updates fields without publishing", async () => {
  let putBody: any = null;
  const { handleToolCall } = createStrapiMcpHandlers({
    strapiBaseUrl: "http://localhost:1337",
    siteBaseUrl: "https://toranjplastic.com",
    fetchFn: async (_input, init) => {
      putBody = JSON.parse(String(init?.body));
      return mockJsonResponse({
        data: {
          documentId: "art-1",
          title: "عنوان ویرایش‌شده",
          slug: "pp-vs-pe",
        },
      });
    },
  });

  const result = await handleToolCall("strapi_update_article_draft", {
    documentId: "art-1",
    title: "عنوان ویرایش‌شده",
  });

  assert.equal((result as any).isError, undefined);
  assert.equal(putBody.data.publishedAt, undefined);
  assert.equal(putBody.data.title, "عنوان ویرایش‌شده");
});

test("strapi_publish_article requires explicit human approval", async () => {
  let called = false;
  const { handleToolCall } = createStrapiMcpHandlers({
    strapiBaseUrl: "http://localhost:1337",
    siteBaseUrl: "https://toranjplastic.com",
    fetchFn: async () => {
      called = true;
      return mockJsonResponse({
        data: { documentId: "art-1", title: "مقاله", slug: "pp-vs-pe" },
      });
    },
  });

  const rejected = await handleToolCall("strapi_publish_article", {
    documentId: "art-1",
    confirmHumanApproval: false,
  });
  assert.equal(rejected.isError, true);
  assert.equal(called, false);

  const approved = await handleToolCall("strapi_publish_article", {
    documentId: "art-1",
    confirmHumanApproval: true,
  });
  assert.equal((approved as any).isError, undefined);
  assert.equal(called, true);
  const parsed = JSON.parse(approved.content[0].text);
  assert.equal(parsed.status, "published");
  assert.equal(parsed.liveUrl, "https://toranjplastic.com/articles/pp-vs-pe");
});

test("strapi_delete_article requires explicit confirmDelete", async () => {
  let deleted = false;
  const { handleToolCall } = createStrapiMcpHandlers({
    strapiBaseUrl: "http://localhost:1337",
    siteBaseUrl: "https://toranjplastic.com",
    fetchFn: async () => {
      deleted = true;
      return mockJsonResponse(null, 204);
    },
  });

  const rejected = await handleToolCall("strapi_delete_article", {
    documentId: "art-1",
  });
  assert.equal(rejected.isError, true);
  assert.equal(deleted, false);

  const confirmed = await handleToolCall("strapi_delete_article", {
    documentId: "art-1",
    confirmDelete: true,
  });
  assert.equal((confirmed as any).isError, undefined);
  assert.equal(deleted, true);
});

test("strapi_search_articles searches title, summary, and slug and uses siteBaseUrl", async () => {
  let requestedUrl = "";
  const { handleToolCall } = createStrapiMcpHandlers({
    strapiBaseUrl: "http://localhost:1337",
    siteBaseUrl: "https://toranjplastic.com",
    fetchFn: async (input) => {
      requestedUrl = String(input);
      return mockJsonResponse({
        data: [
          {
            documentId: "art-2",
            title: "راهنمای گریدهای پلی‌پروپیلن",
            slug: "pp-grades-guide",
            summary: "بررسی کاربرد گریدهای تزریقی PP",
            publishedAt: "2026-11-01T10:00:00.000Z",
            category: { name: "مواد اولیه و پلیمرها" },
          },
        ],
      });
    },
  });

  const result = await handleToolCall("strapi_search_articles", { query: "PP", limit: 5 });
  assert.equal((result as any).isError, undefined);
  assert.match(requestedUrl, /filters\[\$or\]\[0\]\[title\]\[\$containsi\]=PP/);
  assert.match(requestedUrl, /filters\[\$or\]\[1\]\[summary\]\[\$containsi\]=PP/);
  assert.match(requestedUrl, /filters\[\$or\]\[2\]\[slug\]\[\$containsi\]=PP/);

  const parsed = JSON.parse(result.content[0].text);
  assert.equal(parsed[0].url, "https://toranjplastic.com/articles/pp-grades-guide");
});
