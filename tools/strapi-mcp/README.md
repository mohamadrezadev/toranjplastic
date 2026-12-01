# Toranj Plastic — Strapi MCP Server (Model Context Protocol)

این پکیج یک سرور استاندارد **Model Context Protocol (MCP)** است که به ایجنت‌های هوش مصنوعی (مثل Claude, Cursor, Antigravity یا هر کلاینت سازگار با MCP) اجازه می‌دهد مستقیماً به پنل تحریریه **Strapi v5** ترنج پلاستیک متصل شوند و مقالات تخصصی، اخبار و یادداشت‌های فنی را به‌طور خودکار بنویسند، مدیریت و منتشر کنند.

---

## ۱. ابزارهای ارائه‌شده به ایجنت (Tools)

1. `strapi_list_categories`:
   - دریافت دسته‌بندی‌های فعال (مانند «فناوری و تولید») جهت اختصاص هوشمند مقاله.
2. `strapi_list_tags`:
   - دریافت تگ‌های موجود (مانند «تزریق پلاستیک»).
3. `strapi_search_articles`:
   - جستجو در مقالات پیشین با کلمه کلیدی یا عبارت، جهت ممانعت از تکرار عنوان و رعایت استراتژی سئو.
4. `strapi_create_article`:
   - ایجاد **پیش‌نویس (`draft`)** مقاله جدید با اعتبارسنجی نامک یکتا، فیلدهای الزامی و طول متادیتای سئو. انتشار مستقیم مجاز نیست.
5. `strapi_update_article_draft`:
   - ویرایش فیلدهای پیش‌نویس مقاله موجود با `documentId` بدون انتشار نهایی.
6. `strapi_publish_article`:
   - انتشار نهایی مقاله پس از بازبینی و با تأیید صریح انسانی (`confirmHumanApproval: true`).
7. `strapi_delete_article`:
   - حذف مقاله با شناسه `documentId` (نیازمند `confirmDelete: true`).

---

## ۲. نحوه اتصال به ابزارهای هوش مصنوعی

### در Claude Desktop یا Cursor:
در فایل تنظیمات MCP (مثلاً `claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "toranj-strapi": {
      "command": "node",
      "args": [
        "c:/project/toranjplastic/tools/strapi-mcp/dist/index.js"
      ],
      "env": {
        "STRAPI_URL": "http://localhost:1337"
      }
    }
  }
}
```

---

## ۳. دستور اجرای تست خودکار

برای تست زنده ارتباط سرور و انتشار یک مقاله تستی توسط ایجنت:

```bash
node tools/strapi-mcp/test-client.mjs
```
