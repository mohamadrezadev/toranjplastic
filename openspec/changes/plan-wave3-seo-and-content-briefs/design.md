## Context

Issue `#21` نقشه رشد موج سوم سئو را در پنج بخش تعریف می‌کند: داده‌برداری GSC/Keyword Planner، تولید مقالات موج سوم در سه خوشه (تزریق اجرتی، مواد پلیمری، محصولات عمده)، غنی‌سازی کاتالوگ و لینک‌سازی داخلی، سئوی محلی و بیرونی، و پایش تبدیل Umami. بررسی مخزن نشان داد که بخشی از بند ۲.ب از طریق Issue `#25` بسته (`pp-types-homopolymer-gf30-talc-guide` و `polymer-granule-buying-guide-virgin-recycled-compound` منتشرشده و ۳ پیش‌نویس دیگر در `docs/seo/drafts/issue-25-*` و خطوط ۱۱۱ تا ۱۴۹ `frontend/src/lib/article-material-links.ts` موجودند) و همچنین `TrackedCatalogButton` در لندینگ‌های تجاری پیاده‌سازی شده است؛ اما ۵ مقاله جدید (۴ مقاله تزریق کارمزدی + ۱ مقاله فروش عمده لوازم آشپزخانه)، همسان‌سازی اسلاگ‌های کوتاه‌شده با `material-families.ts`، ممیزی کاتالوگ کم‌محتوا و همگام‌سازی مستندات باقی مانده‌اند.

در همین حال، درخت کاری `main` دارای تغییرهای uncommitted قبلی (از جمله تغییر باز M5 در `openspec/changes/complete-seo-competitor-analysis-and-audit-docs/`، `docs/seo/competitor-analysis.md`، `docs/seo/keyword-map.md`، `docs/seo/drafts/issue-25-*`، `frontend/src/lib/article-material-links.ts` و `openspec/specs/*`) است.

## Goals / Non-Goals

**Goals:**
- ایزوله‌سازی کامل تغییر OpenSpec موج سوم تحت capability مستقل `wave3-seo-growth-and-briefs` بدون دست‌کاری تغییر M5 و `openspec/specs/*`
- همسان‌سازی تمام اسلاگ‌های مرجع در `docs/seo/keyword-map.md` و `docs/seo/topical-map-and-briefs.md` با مسیرهای واقعی تعریف‌شده در `frontend/src/lib/material-families.ts`، `frontend/src/app/sitemap.ts` و `backend/prisma/migrations/20261011113000_catalog_products/migration.sql`
- حفظ دقیق هدر، نشانگرهای `Blocked` ردیف‌های ۱ تا ۳۲ و بخش ۳ متعلق به M5 در `docs/seo/keyword-map.md`
- تولید ۵ پیش‌نویس کامل فارسی RTL B2B در `docs/seo/drafts/issue-21-wave3/` با تبدیل معتبر به Strapi v5 Blocks JSON از طریق `markdown-to-blocks.mjs` و رعایت کامل مرزهای `AGENTS.md`
- اتصال ۵ اسلاگ جدید در `frontend/src/lib/article-material-links.ts` با حفظ خطوط ۱ تا ۱۴۹ و پوشش کامل با تست واحد `frontend/src/lib/article-material-links.test.ts`
- مستندسازی دقیق وضعیت `Blocked` برای کلیه اقلام دسته B و توقف پیش از `openspec archive`، `git commit` و `git push`

**Non-Goals:**
- ویرایش `backend/prisma/migrations/20261011113000_catalog_products/migration.sql` (که توسط `catalog-products-migration.spec.ts` محافظت می‌شود) یا دست‌کاری `docs/seo/drafts/issue-25-*`
- ارسال داده به Strapi زنده (`cms.toranjplastic.ir`) بدون `STRAPI_API_TOKEN` و تصاویر `.webp` تأییدشده
- ساخت صفحات تکراری شهرمحور یا درج قیمت، زمان تحویل، MOQ، ظرفیت و گواهی تأییدنشده

## Decisions

1. **ایجاد capability مستقل `wave3-seo-growth-and-briefs`:**
   - مطابق الگوی M5 (`seo-research-and-audit-docs`)، از ویرایش `openspec/specs/public-seo-rendering/spec.md` که روی برنچ `main` از پیش dirty است خودداری می‌شود تا هیچ تداخلی با تغییرهای هم‌زمان پیش نیاید.
2. **پوشش ۵ مقاله جدید موج سوم در `docs/seo/drafts/issue-21-wave3/`:**
   - چون ۲ مقاله بخش ۲.ب در Issue `#25` بسته (`[x]`) منتشرشده اعلام شده‌اند و ۳ مقاله دیگر در `docs/seo/drafts/issue-25-*` آماده و به `article-material-links.ts` متصل هستند، تمرکز تولید پیش‌نویس جدید روی ۵ موضوع فاقد پیش‌نویس در مخزن (۴ مقاله خط ۱ و ۱ مقاله خط ۳) است و هم‌زمان هر ۱۰ موضوع در `keyword-map.md` و `topical-map-and-briefs.md` ردیابی می‌شوند.
3. **اتکا به حقایق تأییدشده مخزن در مقالات B2B:**
   - اطلاعات تماس، نشانی کارخانه کهریزک و ساعات کاری منحصراً از `frontend/src/lib/jsonld.ts` و `frontend/src/app/(public)/(content)/contact/page.tsx`، توان تزریق کارمزدی (۸۰ تا ۴۵۰ تن، ۵ تا ۱۵۰۰ گرم، قالب آماده مشتری، عدم ساخت قالب، رسید رسمی انبار) از `frontend/src/lib/injection-molding-landing.ts` و `scripts/seed-catalog-data.mjs`، و اطلاعات فروش عمده کاتالوگ از `frontend/src/lib/products-landing.ts` و `docs/catalog-media-provenance.md` استخراج می‌شوند.
4. **مرز تست و معماری در فرانت‌اند:**
   - `frontend/src/lib/article-material-links.ts` تنها فایل کد محصولی تغییریافته است و `frontend/src/lib/article-material-links.test.ts` تمام کلیدها و مسیرهای مقصد `BY_SLUG` را در برابر اسلاگ‌های کوتاه‌شده ممنوعه و الگوهای مسیر کانونیکال می‌آزماید.

## Risks / Trade-offs

- **تفاوت بین seed مخزن و دیتابیس زنده:** برخی شناسه‌ها مانند `/injection-molding/thermostat-housing-405` در کد یا seed مخزن نیستند و ممکن است در دیتابیس زنده یا به‌صورت پیش‌نویس معرفی شده باشند؛ این شکاف در `keyword-map.md` و بخش ممیزی `topical-map-and-briefs.md` صریحاً مستند می‌شود.
- **مسدودیت انتشار زنده Strapi و کاتالوگ:** پیش‌نویس‌های `wave3-articles-blocks.json` تا زمان تأمین `STRAPI_API_TOKEN` / نشست مدیریتی و تصاویر `.webp` کاور توسط مالک در حالت آماده آپلود باقی می‌مانند و تغییری در پایگاه‌داده زنده اعمال نمی‌شود.
- **نگهداری Hold Gate:** تا زمانی که اقلام دسته B در وضعیت `Blocked` هستند، تغییر OpenSpec در حالت فعال باقی می‌ماند و آرشیو یا پوش نمی‌شود.
