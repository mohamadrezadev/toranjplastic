# PRD — پایداری کش پاسخ‌های خطا، بهینه‌سازی Meta و تکمیل JSON-LD (Issue #33)

## ۱. مسئله و زمینه
در ممیزی زنده **Raw SSR HTML** روی صفحات اصلی `toranjplastic.ir` (مستندشده در Issue #33)، زیرساخت پایه سئو (تک `<h1>`، `canonical`، `og:image`، نبود تصویر بدون `alt` و حضور JSON-LD پایه) سالم ارزیابی شد؛ اما سه شکاف فنی و سئویی زیر شناسایی گردید:

1. **ریسک کش‌شدن پاسخ خطای `500 + noindex` در مسیرهای عمومی:**
   - قوانین `headers()` در `frontend/next.config.ts` هدر `Cache-Control: public, s-maxage=60, stale-while-revalidate=300` را در لایه routing برای مسیرهای عمومی از جمله `/articles`، `/materials/:path*` و سایر صفحات کاتالوگ صادر می‌کنند.
   - هنگام بروز خطای موقت زیر بار هم‌زمان در `/articles` یا timeout در `/materials/family/*` و `/materials/*`، مرز خطای `(public)/(content)/error.tsx` صفحه `500` با `<meta name="robots" content="noindex, nofollow" />` تولید می‌کند؛ در نتیجه احتمال کش‌شدن پاسخ خطای `500 + noindex` توسط CDN یا reverse proxy وجود دارد.
   - همچنین در درخواست‌های موازی، دریافت هم‌زمان داده از Strapi / Backend نباید باعث خطای `500` ناگهانی یا timeout شکننده شود.
2. **عدم تعادل طول `<title>` و `<meta description>` در ۶ مسیر:**
   - خیلی کوتاه: `/articles` (`21` / `85` کاراکتر)، `/about` (`24` / `96` کاراکتر)، `/contact` (`25` / `92` کاراکتر) و fallback متای `/materials/[slug]` (`36` / `149` کاراکتر).
   - خیلی طولانی (بریده‌شدن در SERP): `/products` (`192` کاراکتر) و `/injection-molding` (`173` کاراکتر) که باید ≤ `155–160` کاراکتر باشند.
3. **اسکیمای JSON-LD ناقص در ۲ مسیر:**
   - `/articles`: فاقد `BreadcrumbList` (و `CollectionPage`).
   - `/materials/[slug]`: تنها `BreadcrumbList` دارد و فاقد اسکیمای آیتم (`Product` بدون قیمت، موجودی یا ادعای تأییدنشده) است.

## ۲. اهداف (Goals)
- **جلوگیری قطعی از صدور `Cache-Control: public` روی پاسخ‌های خطا (`4xx`/`5xx`)** برای مسیرهای عمومی و مقاوم‌سازی fetchهای هم‌زمان `/articles` و `/materials/*`.
- **تنظیم طول استاندارد `<title>` و `<meta description>`** برای ۶ مسیر هدف بدون افزودن ادعای تجاری یا عددی تأییدنشده.
- **تکمیل اسکیمای JSON-LD** با افزودن `BreadcrumbList` + `CollectionPage` به `/articles` و `Product` (بدون قیمت/موجودی) به `/materials/[slug]`.

## ۳. غیرهدف‌ها (Non-Goals)
- افزودن قیمت، موجودی زنده، سبد خرید، پرداخت آنلاین، زمان تحویل یا گواهی تأییدنشده به `Product` JSON-LD یا متای صفحات.
- تغییر رفتار `noindex` / `no-store` صفحات خصوصی (`/account`، `/admin`، `/auth`، `/inquiry`، `/api`، `/search`).
- تغییر طراحی بصری صفحات (موضوع Issueهای UI/UX و پرفورمنس در چنج‌های مستقل پیگیری می‌شود).

## ۴. معیارهای پذیرش (Acceptance Criteria)
1. پاسخ‌های `5xx` (و مسیرهای خطا) در `/articles` و سایر مسیرهای عمومی هرگز هدر `Cache-Control: public` نداشته باشند؛ پاسخ‌های `200` کاتالوگ عمومی رفتار کش مجاز خود را حفظ کنند و صفحات خصوصی همچنان `no-store` / `noindex` بمانند.
2. فراخوانی‌های داده در `/articles` و `/materials/*` زیر درخواست‌های هم‌زمان، در برابر خطاهای گذرا مقاوم‌تر شوند و در صورت fallback ایمن دسته‌بندی‌ها یا retry/timeout مناسب، بی‌دلیل `500` ندهند.
3. طول `description` در `/products` و `/injection-molding` ≤ `160` کاراکتر و متای `/articles`، `/about`، `/contact` و `/materials/[slug]` غنی و مطابق متن واقعی ترنج پلاستیک باشد.
4. خروجی HTML مسیر `/articles` شامل JSON-LD معتبر `BreadcrumbList` و `CollectionPage` و خروجی `/materials/[slug]` شامل `BreadcrumbList` و `Product` (بدون `offers`/قیمت/موجودی ساختگی) باشد.
5. تمام تست‌های واحد، typecheck، lint و `pnpm check:architecture` سبز باشند.
