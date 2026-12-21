## Context

Issue `#26` در ادامه مستندات سئوی مخزن (`docs/seo/competitor-analysis.md` و `docs/seo/keyword-map.md`) تعریف شده است. مخزن پیش‌تر شامل تغییرهای نامرتبط uncommitted روی `openspec/specs/` (`cms-media-management`، `public-seo-rendering`، `seo-crawl-hygiene`) و پیش‌نویس‌های Issue `#25` در `docs/seo/drafts/` است. همچنین ساختار رندرشده فعلی صفحات عمومی در `frontend/src/lib/jsonld.ts`، `frontend/src/app/(public)/(content)/contact/page.tsx`، `frontend/src/app/(public)/(content)/about/page.tsx`، `frontend/src/lib/products-landing.ts`، `frontend/src/lib/injection-molding-landing.ts` و `frontend/src/lib/material-families.ts` به‌عنوان منبع حقیقت (Source of Truth) برای هویت، آدرس، ساعات کاری و ۳ خط فعالیت ترنج پلاستیک عمل می‌کند.

## Goals / Non-Goals

**Goals:**
- پوشش کامل هر ۳ خط کسب‌وکار ترنج پلاستیک در `docs/seo/competitor-analysis.md` با تاریخ بررسی `2026-12-21` و URL دقیق صفحات عمومی مشاهده‌شده
- ابهام‌زدایی شفاف میان شرکت‌های همنام با عنوان `سپنتا پلیمر` (`thermopex.co`، `sepanta-co.com`، `wkpl.ir/c1746`، `sepantapolymer.com`) و ثبت دقیق نحوه مشاهده `homeket.co` (چالش WAF روی HTTP خام و بررسی با Chromium بدون حدس)
- به‌روزرسانی وضعیت‌های قدیمی موج دوم در `docs/seo/competitor-analysis.md` مطابق وضعیت واقعی فعلی مخزن
- ثبت صریح وضعیت `Blocked` و پروتکل برداشت واقعی در `docs/seo/keyword-map.md` و چک‌لیست آماده‌سازی دایرکتوری/Google Maps در `docs/seo/competitor-analysis.md` بدون هیچ عدد ساختگی
- حفظ کامل انزوای Git نسبت به فایل‌های dirty قبلی (`openspec/specs/*`، `docs/seo/drafts/*`، `docs/seo/topical-map-and-briefs.md`، `frontend/*`)

**Non-Goals:**
- تغییر کدهای Next.js، NestJS یا Strapi
- دست‌کاری `docs/seo/topical-map-and-briefs.md` (متعلق به Issue `#21`) یا `docs/seo/drafts/` (متعلق به Issue `#25`)
- وارد کردن هرگونه حجم جست‌وجو، `Impressions`، `Clicks`، `CTR`، `Position`، ترافیک یا رتبه دامین تخمینی
- درج `hasMap` در `jsonld.ts` یا ادعای ثبت دایرکتوری پیش از تکمیل OTP/پرداخت و تأیید مالک

## Decisions

1. **تعریف capability مستقل `seo-research-and-audit-docs`:**
   - به جای ویرایش `openspec/specs/public-seo-rendering/spec.md` (که پیش‌تر روی برنچ `main` dirty است و رفتار runtime Next.js را کنترل می‌کند)، یک capability مستقل برای اسناد تحقیق و ممیزی سئو تعریف می‌شود. این الگو مشابه `catalog-media-provenance` مستندات مرجع مخزن را زیر حاکمیت OpenSpec قرار می‌دهد بدون آنکه به تغییرهای هم‌زمان آسیب بزند.
2. **ثبت مشاهدات واقعی رقبای عمومی به‌جای آمارهای تخمینی:**
   - تمامی بررسی‌ها در `2026-12-21` مستقیماً از صفحات عمومی (از طریق HTTP خواندنی و برای `homeket.co` دارای `.wgchallenge` از طریق Chromium بدون تعامل نوشتاری و جست‌وجوی عمومی معتبر) انجام شده و فقط متا، `H1`، `JSON-LD`، ساختار کاتالوگ و مسیر تبدیل قابل مشاهده ثبت می‌شوند.
3. **نگهداری دقیق وضعیت `Blocked` و توقف پیش از Archive/Commit/Push:**
   - از آنجا که معیار پذیرش دوم Issue `#26` (استناد ۱۰۰٪ `keyword-map.md` به خروجی واقعی GSC و Keyword Planner) و بندهای ۲ تا ۵ آن نیازمند دسترسی و اقدام بیرونی هستند، `tasks.md` موارد انجام‌نشده را صریحاً `[BLOCKED: ...]` نگه می‌دارد و تغییر OpenSpec آرشیو، کامیت یا push نمی‌شود.

## Risks / Trade-offs

- **ریسک تغییر یا چالش WAF روی سایت‌های رقبا:** ممکن است ساختار یا متای سایت‌های بیرونی در زمان‌های بعدی تغییر کند یا چالش `.wgchallenge` فعال باشد؛ ثبت تاریخ دقیق `2026-12-21` و روش بررسی (`HTTP` / `Chromium`) منشأ مشاهده را مستند و قابل راستی‌آزمایی نگه می‌دارد.
- **ریسک ناهماهنگی با تغییرهای آینده Issue `#21`:** ویرایش در Issue `#26` به `docs/seo/competitor-analysis.md` و `docs/seo/keyword-map.md` محدود می‌شود و `docs/seo/topical-map-and-briefs.md` دست‌نخورده می‌ماند تا تداخلی با Milestone 6 ایجاد نشود.
