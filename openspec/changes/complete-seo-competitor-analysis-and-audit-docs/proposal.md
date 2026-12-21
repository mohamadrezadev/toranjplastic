## Why

مسئولیت مستندسازی سئو در Issue `#26` نیازمند تکمیل سند تحلیل رقبا (`docs/seo/competitor-analysis.md`) در هر سه خط کسب‌وکار ترنج پلاستیک (به‌ویژه خط سوم لوازم آشپزخانه عمده و رقبای تکمیلی خط اول و دوم بر اساس مشاهدات مستقیم صفحات عمومی در تاریخ `2026-12-21`) و شفاف‌سازی وضعیت داده‌های واقعی Google Search Console، Google Keyword Planner و ثبت دایرکتوری‌های صنعتی/Google Maps در مستندات مخزن است.

در وضعیت فعلی، دسترسی خارجی به حساب‌های Google Search Console، Google Keyword Planner، پنل Google Business Profile (پین کهریزک) و اعتبارسنجی OTP/پرداخت در `wikiplast.ir/register` در این محیط وجود ندارد. بنابراین مطابق اصل دقت داده و قرارداد `R1/R2`، فقط بخش‌های قابل استناد به مشاهدات عمومی و منابع تأییدشده مخزن تکمیل می‌شوند و موارد وابسته به داده یا اقدام بیرونی بدون هرگونه عددسازی به‌عنوان `Blocked` ثبت می‌گردند.

## What Changes

- تکمیل `docs/seo/competitor-analysis.md` با مشاهدات مستقیم صفحات عمومی در تاریخ `2026-12-21` برای:
  - رقبای خط سوم (`هوم‌کت`، `لیمون`، `پلاستیک ناصر`) و ماتریس مقایسه خط سوم در برابر `/products` و `/inquiry/product`
  - رقبای تکمیلی خط اول و دوم (`دقیق‌سازان پیشرو`، `پویا پلاست`، `بهزادی پلاستیک`، `صنایع پلیمری متین`، `پلی ماد` و ابهام‌زدایی صریح نهادهای `سپنتا پلیمر`)
  - به‌روزرسانی وضعیت‌های قدیمی موج دوم در ماتریس مقایسه و افزودن چک‌لیست آماده‌سازی ثبت دایرکتوری صنعتی (`wikiplast.ir/register`) و پروفایل محلی Google Maps کهریزک با وضعیت صریح `Blocked`
- به‌روزرسانی `docs/seo/keyword-map.md` (بخش ۳ و نشانگرهای ردیف‌های ۱ تا ۳۲) برای ثبت صریح وضعیت `Blocked` جهت برداشت واقعی GSC، Google Keyword Planner و بازنگری CTR-محور `metaTitle` / `metaDescription` بدون حدس و عددسازی

## Capabilities

### New Capabilities
- `seo-research-and-audit-docs`: مستندسازی تحلیل رقبا در هر سه خط کسب‌وکار با URL و تاریخ بررسی دقیق، اصول صفر-عددسازی در نقشه کلمات کلیدی (`keyword-map.md`)، و چک‌لیست آماده‌سازی دایرکتوری صنعتی و پروفایل محلی با ثبت صریح موانع بیرونی (`Blocked`).

### Modified Capabilities
- ندارد (فایل‌های موجود `openspec/specs/*` دست‌نخورده باقی می‌مانند).

## Non-Goals

- تولید یا حدس زدن هرگونه حجم جست‌وجو (`Search Volume`)، سختی کلمه کلیدی (`KD`)، `CPC`، ترافیک ماهانه، `DA/PA`، رتبه سئو یا آمار فروش
- بازنویسی `metaTitle`/`metaDescription` بر پایه فرضیه CTR بدون خروجی واقعی `Google Search Console`
- اجرای ثبت‌نام پولی/OTP در `wikiplast.ir/register` یا درج `hasMap` در کد پیش از تأیید پین Google Maps توسط مالک
- افزودن سبد خرید، قیمت آنلاین، موجودی زنده یا تغییر در کد `frontend/`، `backend/`، `cms/` یا `docs/seo/drafts/`
- اجرای `openspec archive`، `git commit` یا `git push` تا زمان رفع موانع بیرونی Issue `#26`

## Impact

- `openspec/changes/complete-seo-competitor-analysis-and-audit-docs/` (مستندات تغییر OpenSpec)
- `docs/seo/competitor-analysis.md`
- `docs/seo/keyword-map.md`
