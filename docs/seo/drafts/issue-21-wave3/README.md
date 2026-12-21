# پیش‌نویس ۵ مقاله جدید موج سوم سئو (Issue #21)

این بسته شامل پیش‌نویس ۵ مقاله جدید موج سوم (۴ مقاله خط ۱ تزریق کارمزدی + ۱ مقاله خط ۳ خرید عمده لوازم آشپزخانه) است که پس از بررسی هم‌پوشانی با بسته Issue `#25` (مقالات `#17–#21` در `docs/seo/drafts/issue-25-*`) تهیه شده است.

## محتوای پوشه
1. `22-injection-molding-per-shot-rate-calculation.md` — اجرت هر ضرب تزریق پلاستیک چگونه محاسبه می‌شود؟
2. `23-injection-mold-trial-and-customer-handover-guide.md` — تست قالب تزریق پلاستیک و شرایط تحویل قالب مشتری به کارخانه
3. `24-heavy-plastic-injection-molding-300-to-450-ton.md` — تزریق قطعات پلاستیکی سنگین با دستگاه ۳۰۰ تا ۴۵۰ تن (تا ۱۵۰۰ گرم)
4. `25-south-tehran-kahrizak-contract-injection-logistics.md` — راهنمای لجستیکی سفارش تزریق کارمزدی در محدوده جنوب تهران و کهریزک
5. `26-wholesale-plastic-kitchenware-factory-buying-guide.md` — راهنمای خرید عمده لوازم پلاستیکی آشپزخانه مستقیم از کارخانه
6. `wave3-articles.json` — داده کامل Markdown + متادیتا + FAQ + منابع + `relatedLinks`
7. `wave3-articles-blocks.json` — خروجی تبدیل‌شده به **Strapi v5 Blocks JSON** آماده ثبت به‌صورت Draft در `cms.toranjplastic.ir/admin`

## وضعیت
- **لینک‌سازی داخلی در کد فرانت‌اند:** متصل در `frontend/src/lib/article-material-links.ts` و تاییدشده در `frontend/src/lib/article-material-links.test.ts`
- **آپلود در Strapi زنده و تصویر کاور `.webp` (۱۶:۹):** `Blocked` (نیازمند `STRAPI_API_TOKEN` / نشست ادمین `cms.toranjplastic.ir` و تصاویر `.webp` تأییدشده مالک)
