## Why

تکمیل موج سوم نقشه رشد سئو در Issue `#21` نیازمند همگام‌سازی مستندات `docs/seo/keyword-map.md` و `docs/seo/topical-map-and-briefs.md` با وضعیت واقعی مخزن (از جمله هم‌ترازی اسلاگ‌های کوتاه‌شده با مسیرهای کانونیکال، ثبت دستاوردهای بسته `#25`، ممیزی صفحات کم‌محتوای کاتالوگ و به‌روزرسانی وضعیت پایش Umami)، تهیه پیش‌نویس‌های Strapi Blocks JSON برای ۵ مقاله باقی‌مانده موج سوم (۴ مقاله خط ۱ تزریق کارمزدی و ۱ مقاله خط ۳ فروش عمده لوازم آشپزخانه)، و اتصال آن‌ها به جدول لینک‌های داخلی فرانت‌اند (`frontend/src/lib/article-material-links.ts`) با تست واحد است.

در عین حال، داده‌های واقعی Google Search Console، حجم جست‌وجوی Google Keyword Planner، داده‌های زنده Umami، دسترسی مدیریتی به Strapi زنده (`cms.toranjplastic.ir`)، مشخصات فنی تأییدشده توسط مالک برای اقلام کاتالوگ، تصاویر واقعی `.webp` کارخانه و کاور مقالات، پروفایل Google Maps کهریزک و ثبت‌نام `wikiplast.ir` در این محیط در دسترس نیستند؛ بنابراین مطابق قرارداد `R1/R2` و `AGENTS.md` فقط اقلام متکی به داده‌های تأییدشده مخزن (دسته A) اجرا می‌شوند و اقلام وابسته به داده یا دسترسی بیرونی (دسته B) بدون هیچ عددسازی به‌عنوان `Blocked` ثبت می‌گردند.

## What Changes

- به‌روزرسانی `docs/seo/keyword-map.md` با حفظ کامل هدر، نشانگرهای `Blocked` ردیف‌های ۱ تا ۳۲ و بخش ۳ متعلق به M5 (`#26`):
  - اصلاح اسلاگ‌های کوتاه‌شده در ردیف‌های ۳۶، ۳۹، ۴۱ و ۴۲ به مسیرهای کانونیکال دقیق (`/materials/polyamide-pa6-gf30`، `/materials/polyamide-pa66-gf30`، `/materials/polypropylene-pp-general-purpose`، `/materials/polypropylene-pp-gf30`، `/materials/polypropylene-pp-talc`، `/materials/family/acrylonitrile-butadiene-styrene`)
  - به‌روزرسانی وضعیت `#42` (`pp-types-homopolymer-gf30-talc-guide`) و افزودن ردیف‌های `polymer-granule-buying-guide-virgin-recycled-compound`، ۳ پیش‌نویس Issue `#25` (`docs/seo/drafts/issue-25-articles-blocks.json`) و ۵ مقاله جدید موج سوم (`docs/seo/drafts/issue-21-wave3/wave3-articles-blocks.json`) با حفظ نشانگر `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner`
  - افزودن یادداشت دقیق تفاوت seed مخزن با دیتابیس زنده برای `/injection-molding/thermostat-housing-405` و `/materials/high-density-polyethylene`
- به‌روزرسانی `docs/seo/topical-map-and-briefs.md`:
  - اصلاح اسلاگ‌های کوتاه‌شده ردیف‌های ۱۱ تا ۱۶ جدول بخش ۲ به مسیرهای کانونیکال `/materials/...` و `/materials/family/...`
  - همگام‌سازی خوشه‌های ۱ تا ۶ با وضعیت Issue `#25` و موج سوم و افزودن بریف‌های کامل ساختاریافته برای ۵ مقاله جدید موج سوم (به‌همراه ارجاع متقابل `polymer-granule-buying-guide-virgin-recycled-compound`)
  - افزودن بخش «ممیزی صفحات کم‌محتوای کاتالوگ و چک‌لیست مشخصات مالک» با مستندسازی ۹ ردیف `Product` در `backend/prisma/migrations/20261011113000_catalog_products/migration.sql` (۶ ردیف ریدایرکت ۳۰۱ در `frontend/next.config.ts`) و `scripts/seed-catalog-data.mjs` بدون تغییر migration یا ساخت داده
  - همگام‌سازی بخش ۳ (`پایش تبدیل`) با پیاده‌سازی فعلی `TrackedCatalogButton` و `ArticleLeadCta` و ثبت وضعیت `Blocked` برای تحلیل داده زنده Umami
- تولید ۵ پیش‌نویس مقاله کامل فارسی RTL B2B در مسیر `docs/seo/drafts/issue-21-wave3/` (فایل‌های Markdown، `wave3-articles.json` و خروجی تبدیل‌شده `wave3-articles-blocks.json` مطابق `cms/src/api/article/content-types/article/schema.json`)
- افزودن ۵ اسلاگ جدید موج سوم به `frontend/src/lib/article-material-links.ts` (با حفظ کامل خطوط ۱ تا ۱۴۹) و ایجاد تست واحد `frontend/src/lib/article-material-links.test.ts` برای اعتبارسنجی مسیرهای کانونیکال

## Capabilities

### New Capabilities
- `wave3-seo-growth-and-briefs`: همگام‌سازی نقشه کلمات کلیدی و نقشه موضوعی موج سوم، اصلاح اسلاگ‌های کانونیکال، ممیزی کم‌محتوایی کاتالوگ، تولید پیش‌نویس‌های Strapi Blocks JSON برای ۵ مقاله جدید موج سوم، اتصال لینک‌های داخلی فرانت‌اند با تست واحد، و ثبت صریح موارد مسدودشده بیرونی (`Blocked`).

### Modified Capabilities
- ندارد (فایل‌های `openspec/specs/*` و تغییر M5 در `openspec/changes/complete-seo-competitor-analysis-and-audit-docs/` دست‌نخورده باقی می‌مانند).

## Non-Goals

- تولید یا حدس زدن هرگونه داده Google Search Console، Google Keyword Planner یا آمار تبدیل Umami
- درج قیمت ساختگی، نرخ اجرت ساعتی یا ضربی، حداقل تیراژ سفارش (MOQ)، تعداد در کارتن، زمان تحویل، ظرفیت خارج از بازه تأییدشده ۸۰ تا ۴۵۰ تن / ۵ تا ۱۵۰۰ گرم یا شماره گواهی بهداشتی/فودگرید
- افزودن `hasMap` در `jsonld.ts` یا ادعای مالکیت/ثبت پین Google Maps کهریزک و `wikiplast.ir`
- تغییر در `docs/seo/competitor-analysis.md`، `openspec/changes/complete-seo-competitor-analysis-and-audit-docs/`، `openspec/specs/*`، `docs/seo/drafts/issue-25-*` یا `backend/prisma/migrations/20261011113000_catalog_products/migration.sql`
- اجرای `openspec archive`، `git commit` یا `git push` تا زمان رفع موانع بیرونی Issue `#21`

## Impact

- `openspec/changes/plan-wave3-seo-and-content-briefs/`
- `docs/seo/keyword-map.md`
- `docs/seo/topical-map-and-briefs.md`
- `docs/seo/drafts/issue-21-wave3/`
- `frontend/src/lib/article-material-links.ts`
- `frontend/src/lib/article-material-links.test.ts`
