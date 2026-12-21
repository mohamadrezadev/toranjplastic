# تحقیق کلمات کلیدی و نقشه یکپارچه سئو (Keyword Map) — ترنج پلاستیک

> **مرجع:** Issue `#12`، `#13` و `#26`
> **آخرین به‌روزرسانی:** ۲۰۲۶-۱۲-۲۱
> **اصل شفافیت داده:** هیچ حجم جست‌وجو (`Search Volume`)، سختی (`KD`)، `CPC`، `Impressions`، `Clicks`، `CTR` یا `Average Position` بدون استخراج مستقیم از **Google Search Console** یا **Google Keyword Planner** حدس زده نشده است. تا زمان دریافت خروجی‌های واقعی از مالک/اپراتور سئو، ردیف‌های ۱ تا ۳۲ و ممیزی CTR در وضعیت صریح **`Blocked`** قرار دارند.

---

## ۱. قوانین جلوگیری از هم‌پوشانی (Anti-Cannibalization Rules)

1. **هر نیت جست‌وجو = یک URL کانونیکال:**
   - صفحات مادر (`/injection-molding`, `/materials`, `/products`) فقط روی کلیدواژه‌های جامع تجاری/تراکنشی هدف‌گذاری می‌شوند.
   - صفحات خانواده (`/materials/family/[slug]`) روی کلیدواژه کلی هر خانواده پلیمر (`خرید و استعلام پلی‌آمید PA`، `پلی‌استال POM` و...) متمرکزند.
   - صفحات زیرگرید (`/materials/[slug]`) روی گرید مشخص (`PA6`, `PA66`, `PA6 GF30`, `POM-H`, `PP GF30` و...) متمرکزند.
   - مقالات (`/articles/[slug]`) **فقط** روی پرسش‌های آموزشی، مقایسه‌ای و راهنماهای فنی (`تفاوت PA6 و PA66`، `عوامل قیمت تزریق`، `عیوب تزریق`) هدف‌گذاری می‌شوند و لینک داخلی به صفحه مادر/ماده می‌دهند.
2. **پارامترهای فیلتر و جست‌وجو ایندکس نمی‌شوند:** `/search`، `/products?category=...` و `/materials?family=...` دارای `noindex` هستند تا محتوای تکراری نسازند.

---

## ۲. نقشه کامل کلمات کلیدی (۵۱ عبارت در ۴ خوشه اصلی)

### الف) خوشه خدمات تزریق پلاستیک کارمزدی (اولویت ۱ — لیدسازی مستقیم)

| # | کلمه کلیدی اصلی | عبارت‌های مرتبط / فرعی | نیت جست‌وجو | URL مقصد (Canonical Target) | Title پیشنهادی | H1 پیشنهادی | داده واقعی GSC / ابزار |
|---|---|---|---|---|---|---|---|
| ۱ | **خدمات تزریق پلاستیک** | تزریق پلاستیک صنعتی، کارخانه تزریق پلاستیک | تراکنشی / تجاری | `/` و `/injection-molding` *(صفحه اصلی برند + لندینگ خدمات)* | `خدمات تزریق پلاستیک کارمزدی در کهریزک | ترنج پلاستیک` | `خدمات تزریق پلاستیک کارمزدی` | `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` |
| ۲ | **تزریق پلاستیک اجرتی** | تزریق پلاستیک کارمزدی، پیمانکاری تزریق پلاستیک | تراکنشی | `/injection-molding` | `خدمات تزریق پلاستیک کارمزدی و اجرتی | ترنج پلاستیک` | `خدمات تزریق پلاستیک` | `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` |
| ۳ | **تولید قطعات پلاستیکی با قالب مشتری** | سفارش تزریق با قالب مشتری، تزریق پلاستیک کهریزک | تراکنشی | `/injection-molding/precision-injection` *(یا صفحه اختصاصی قالب مشتری)* | `تزریق پلاستیک با قالب مشتری در کهریزک` | `تزریق دقیق با قالب مشتری` | `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` |
| ۴ | **اجرت و قیمت تزریق پلاستیک** | عوامل قیمت تمام‌شده قطعه تزریقی، محاسبه هزینه تزریق | تجاری / مقایسه‌ای | `/articles/injection-molding-cost-factors` *(منتشرشده)* | `عوامل قیمت تمام‌شده قطعه تزریقی | ترنج پلاستیک` | `قیمت تمام‌شده قطعه تزریقی از چه عواملی تشکیل می‌شود؟` | `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` |
| ۵ | **مراحل سفارش تزریق پلاستیک** | راهنمای تزریق کارمزدی، قرارداد تزریق پلاستیک | آموزشی / تجاری | `/articles/contract-plastic-injection-molding-guide` *(منتشرشده)* | موجود در Strapi | موجود در Strapi | `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` |
| ۶ | **چک‌لیست استعلام قطعه تزریقی** | مدارک لازم برای استعلام تزریق، اطلاعات قالب برای تزریق | تجاری / استعلامی | `/articles/injection-part-inquiry-checklist` *(منتشرشده)* | موجود در Strapi | موجود در Strapi | `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` |
| ۷ | **انتخاب تناژ دستگاه تزریق پلاستیک** | محاسبه تناژ دستگاه تزریق، دستگاه ۸۰ تا ۴۵۰ تن | تخصصی / آموزشی | `/articles/injection-machine-tonnage-selection` *(منتشرشده)* | موجود در Strapi | موجود در Strapi | `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` |
| ۸ | **عیوب رایج تزریق پلاستیک** | تاب‌برداشتن قطعه پلاستیکی، فرورفتگی تزریق، پلیسه‌زدن | آموزشی | `/articles/common-injection-molding-defects` *(منتشرشده)* | موجود در Strapi | موجود در Strapi | `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` |
| ۹ | **اصول طراحی قطعه برای تزریق پلاستیک** | طراحی ضخامت دیواره و زاویه خروج قطعه پلاستیکی | آموزشی / تخصصی | `/articles/plastic-part-design-for-injection` *(منتشرشده)* | موجود در Strapi | موجود در Strapi | `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` |
| ۱۰ | **نگهداری و سرویس قالب تزریق پلاستیک** | تعمیرات و نگهداری قالب تزریق، تمیزکاری قالب | آموزشی | `/articles/injection-mold-maintenance` *(منتشرشده)* | موجود در Strapi | موجود در Strapi | `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` |
| ۱۱ | **تزریق قطعات خودرویی پلاستیکی** | قاب تسمه تایم ۴۰۵/۲۰۶/پراید، پوسته ترموستات ۴۰۵ | تراکنشی / کاتالوگ خدمات | `/injection-molding/thermostat-housing-405` و صفحات قاب تسمه تایم | عنوان هر صفحه خدمت | نام قطعه | `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` |
| ۱۲ | **تزریق کارمزدی قطعات برس و جارو** | سر جارو، توالت‌شور، بوش دسته جارو، سطل پدالی | تراکنشی / کاتالوگ خدمات | `/injection-molding/broom-head`, `toilet-brush`, `pedal-bin` و... | عنوان هر صفحه خدمت | نام قطعه | `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` |

---

### ب) خوشه تأمین مواد اولیه پلیمری (اولویت ۱ — ۵ خانواده و ۱۱ زیرگرید)

| # | کلمه کلیدی اصلی | عبارت‌های مرتبط / فرعی | نیت جست‌وجو | URL مقصد (Canonical Target) | وضعیت صفحه | داده واقعی GSC / ابزار |
|---|---|---|---|---|---|---|
| ۱۳ | **تأمین مواد اولیه پلیمری** | خرید گرانول پلیمری، فروش عمده مواد اولیه پلاستیک | تراکنشی / تجاری | `/materials` | فعال (دارای FAQ + کارت ۵ خانواده) | `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` |
| ۱۴ | **مواد اولیه پلی‌آمید (PA)** | خرید گرانول نایلون، تأمین پلی‌آمید مهندسی | تجاری / تراکنشی | `/materials/family/polyamide` | فعال | `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` |
| ۱۵ | **خرید و استعلام گرانول PA6** | پلی‌آمید ۶، مواد اولیه PA6 | تراکنشی | `/materials/polyamide-pa6` | فعال | `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` |
| ۱۶ | **خرید و استعلام گرانول PA66** | پلی‌آمید ۶۶، مواد اولیه PA66 | تراکنشی | `/materials/polyamide-pa66` | فعال | `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` |
| ۱۷ | **خرید پلی‌آمید الیاف شیشه PA6 GF30** | گرانول نایلون ۶ الیاف‌دار ۳۰ درصد | تراکنشی | `/materials/polyamide-pa6-gf30` | فعال | `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` |
| ۱۸ | **خرید گرانول PA66 GF30** | پلی‌آمید ۶۶ الیاف شیشه ۳۰ درصد | تراکنشی | `/materials/polyamide-pa66-gf30` | فعال | `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` |
| ۱۹ | **مواد اولیه پلی‌استال (POM)** | خرید گرانول استال، تأمین پلی‌اکسی‌متیلن | تجاری / تراکنشی | `/materials/family/polyacetal` | فعال | `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` |
| ۲۰ | **خرید پلی‌استال هموپلیمر (POM-H)** | گرانول استال هموپلیمر، درلین | تراکنشی | `/materials/polyacetal-pom-h` | فعال | `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` |
| ۲۱ | **خرید پلی‌استال کوپلیمر (POM-C)** | گرانول استال کوپلیمر | تراکنشی | `/materials/polyacetal-pom-c` | فعال | `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` |
| ۲۲ | **خرید گرانول پلی‌کربنات (PC)** | مواد اولیه پلی‌کربنات شفاف و رنگی | تراکنشی / تجاری | `/materials/family/polycarbonate` و `/materials/polycarbonate-pc` *(صفحه خانواده برای موضوع کلی و زیرگرید برای گرید عمومی)* | فعال | `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` |
| ۲۳ | **خرید گرانول ABS** | مواد اولیه ای‌بی‌اس، تأمین ABS تزریقی | تراکنشی / تجاری | `/materials/family/acrylonitrile-butadiene-styrene` و `/materials/abs` | فعال | `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` |
| ۲۴ | **مواد اولیه پلی‌پروپیلن (PP)** | خرید گرانول پ‌پ، تأمین پلی‌پروپیلن تزریقی | تجاری / تراکنشی | `/materials/family/polypropylene` | فعال | `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` |
| ۲۵ | **پلی‌پروپیلن همه‌منظوره (PP General)** | گرانول PP تزریقی عمومی | تراکنشی | `/materials/polypropylene-pp-general-purpose` | فعال | `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` |
| ۲۶ | **خرید PP GF30** | پلی‌پروپیلن الیاف شیشه ۳۰ درصد | تراکنشی | `/materials/polypropylene-pp-gf30` | فعال | `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` |
| ۲۷ | **خرید PP تالک‌دار (PP Talc)** | پلی‌پروپیلن پرشده با تالک | تراکنشی | `/materials/polypropylene-pp-talc` | فعال | `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` |
| ۲۸ | **گرانول پلی‌اتیلن سنگین (HDPE)** | مواد اولیه HDPE تزریقی | تراکنشی | `/materials/high-density-polyethylene` *(در صورت انتشار در DB)* | موجود در seed | `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` |

---

### ج) خوشه محصولات اختصاصی ترنج (اولویت ۲ — فروش عمده B2B)

| # | کلمه کلیدی اصلی | عبارت‌های مرتبط / فرعی | نیت جست‌وجو | URL مقصد (Canonical Target) | وضعیت | داده واقعی GSC / ابزار |
|---|---|---|---|---|---|---|
| ۲۹ | **خرید عمده محصولات پلاستیکی ترنج** | تولید و فروش عمده لوازم پلاستیکی آشپزخانه | تراکنشی / تجاری | `/products` | فعال | `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` |
| ۳۰ | **نظم‌دهنده یخچال پلاستیکی عمده** | باکس نظم‌دهنده یخچال شفاف، سفارش عمده | تراکنشی | `/products/refrigerator-organizer` | فعال | `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` |
| ۳۱ | **نمک‌پاش و ادویه‌پاش پلاستیکی عمده** | خرید عمده نمکدان پلاستیکی ترنج | تراکنشی | `/products/spice-dispenser` | فعال | `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` |
| ۳۲ | **آبریز و روغن‌ریز پلاستیکی عمده** | خرید عمده بطری روغن‌ریز چندمنظوره پلاستیکی | تراکنشی | `/products/all-purpose-liquid-dispenser` | فعال | `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` |

> **یادداشت انطباق Seed مخزن با دیتابیس زنده (ردیف‌های ۱۱ و ۲۸):**
> - `/injection-molding/thermostat-housing-405` (ردیف ۱۱) در فایل‌های seed یا migration مخزن (`scripts/seed-catalog-data.mjs` و `backend/prisma/migrations/20261011113000_catalog_products/migration.sql`) تعریف نشده و فقط در صورت ثبت مستقیم در دیتابیس زنده از طریق `/admin/*` فعال است (در seed مخزن تنها خدمت `precision-injection` به همراه ۶ محصول نظافتی منتقل‌شده با ریدایرکت ۳۰۱ در `frontend/next.config.ts` وجود دارد).
> - `/materials/high-density-polyethylene` (ردیف ۲۸) در `scripts/seed-catalog-data.mjs` همراه با `polypropylene-homopolymer` و `polypropylene-copolymer` تعریف شده است، اما در آرایه ۵ خانواده و ۱۱ زیرگرید `frontend/src/lib/material-families.ts` حضور ندارد؛ بنابراین نمایه شدن آن وابسته به وضعیت انتشار در دیتابیس زنده است.

---

### د) خوشه مقالات تخصصی و آموزشی پشتیبان (منتشرشده + موج دوم و سوم)

| # | کلمه کلیدی اصلی | نیت جست‌وجو | URL مقصد (Canonical Target) | وضعیت | لینک داخلی هدف | داده واقعی GSC / ابزار |
|---|---|---|---|---|---|---|
| ۳۳ | **تفاوت PP و PE در تزریق پلاستیک** | آموزشی | `/articles/pp-vs-pe-injection-molding` | منتشرشده | `/materials/family/polypropylene`، `/materials/polypropylene-pp-general-purpose`، `/materials/polypropylene-pp-gf30`، `/materials/polypropylene-pp-talc` | `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` |
| ۳۴ | **شاخص جریان مذاب (MFI) و انتخاب گرید** | آموزشی / تخصصی | `/articles/polymer-grade-mfi-guide` | منتشرشده | `/materials` و ۴ خانواده مهندسی در `/materials/family/*` | `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` |
| ۳۵ | **پلاستیک مناسب ظروف غذا و آشپزخانه (Food Grade)** | آموزشی / تجاری | `/articles/food-grade-plastic-kitchenware` | منتشرشده | `/products` و `/materials/family/polypropylene` | `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` |
| ۳۶ | **تفاوت PA6 و PA66 و گریدهای الیاف‌دار (GF30)** | تجاری / مقایسه‌ای | `/articles/pa6-vs-pa66-glass-filled-polyamide` | منتشرشده | `/materials/family/polyamide`، `/materials/polyamide-pa6`، `/materials/polyamide-pa66`، `/materials/polyamide-pa6-gf30`، `/materials/polyamide-pa66-gf30` | `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` |
| ۳۷ | **تفاوت POM-H و POM-C در قطعات صنعتی** | تجاری / مقایسه‌ای | `/articles/pom-homopolymer-vs-copolymer` | منتشرشده | `/materials/family/polyacetal`، `/materials/polyacetal-pom-h`، `/materials/polyacetal-pom-c` | `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` |
| ۳۸ | **مقایسه پلی‌کربنات (PC) و ABS در قطعات صنعتی و خودرویی** | تجاری / مقایسه‌ای | `/articles/pc-vs-abs-industrial-automotive-parts` | منتشرشده | `/materials/family/polycarbonate`، `/materials/polycarbonate-pc`، `/materials/family/acrylonitrile-butadiene-styrene`، `/materials/abs` | `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` |
| ۳۹ | **تفاوت مواد اولیه پلیمری نو و بازیافتی** | آموزشی / مقایسه‌ای | `/articles/virgin-vs-recycled-polymer-materials` | منتشرشده | `/materials`، `/materials/polypropylene-pp-general-purpose`، `/materials/abs`، `/products` | `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` |
| ۴۰ | **پارامترهای کلیدی فرایند تزریق پلاستیک** | آموزشی / تخصصی | `/articles/injection-molding-process-parameters` | منتشرشده | `/injection-molding`، `/inquiry/injection`، `/materials` | `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` |
| ۴۱ | **انتخاب مستربچ و رنگدانه در تزریق پلاستیک** | آموزشی / تخصصی | `/articles/masterbatch-pigment-selection` | منتشرشده | `/injection-molding`، `/materials/polypropylene-pp-general-purpose`، `/materials/polycarbonate-pc`، `/materials/abs` | `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` |
| ۴۲ | **انواع پلی‌پروپیلن تزریقی: PP ساده، GF30 و تالک‌دار** | آموزشی / تجاری | `/articles/pp-types-homopolymer-gf30-talc-guide` | **منتشرشده (Issue #25)** | `/materials/family/polypropylene`، `/materials/polypropylene-pp-general-purpose`، `/materials/polypropylene-pp-gf30`، `/materials/polypropylene-pp-talc`، `/inquiry/material` | `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` |
| ۴۳ | **تفاوت گرانول، پرک آسیابی و کامپاند پلیمری** | آموزشی / تجاری | `/articles/polymer-granule-buying-guide-virgin-recycled-compound` | **منتشرشده (Issue #25)** | `/materials`، `/materials/polypropylene-pp-general-purpose`، `/materials/polypropylene-pp-talc`، `/materials/abs`، `/inquiry/material` | `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` |
| ۴۴ | **خشک‌کردن و رطوبت‌گیری مواد پلاستیک پیش از تزریق** | آموزشی / تخصصی | `/articles/polymer-drying-moisture-control-injection-molding` | **پیش‌نویس آماده Strapi Blocks JSON (Issue #25)** (`docs/seo/drafts/issue-25-articles-blocks.json`) | `/materials/family/polyamide`، `/materials/polyamide-pa6`، `/materials/polyamide-pa66`، `/materials/polycarbonate-pc`، `/materials/abs`، `/materials/polyacetal-pom-c`، `/inquiry/material` | `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` |
| ۴۵ | **درصد جمع‌شدگی (Shrinkage) پلیمرها در قالب‌گیری تزریقی** | مقایسه‌ای / تخصصی | `/articles/polymer-shrinkage-injection-molding-guide` | **پیش‌نویس آماده Strapi Blocks JSON (Issue #25)** (`docs/seo/drafts/issue-25-articles-blocks.json`) | `/materials`، `/materials/family/polypropylene`، `/materials/polypropylene-pp-talc`، `/materials/family/polyacetal`، `/materials/family/polyamide`، `/materials/abs` | `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` |
| ۴۶ | **انتخاب پلاستیک مقاوم به حرارت و ضربه (جایگزینی فلز)** | تجاری / تخصصی | `/articles/heat-impact-resistant-engineering-plastics-metal-replacement` | **پیش‌نویس آماده Strapi Blocks JSON (Issue #25)** (`docs/seo/drafts/issue-25-articles-blocks.json`) | `/materials/polyamide-pa66-gf30`، `/materials/polyamide-pa6-gf30`، `/materials/polypropylene-pp-gf30`، `/materials/polycarbonate-pc`، `/materials/polyacetal-pom-h`، `/inquiry/material` | `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` |
| ۴۷ | **محاسبه اجرت هر ضرب تزریق پلاستیک (ضربی، ساعتی و وزنی)** | تجاری / مقایسه‌ای | `/articles/injection-molding-per-shot-rate-calculation` | **پیش‌نویس آماده Strapi Blocks JSON (موج سوم — Issue #21)** (`docs/seo/drafts/issue-21-wave3/wave3-articles-blocks.json`) | `/injection-molding`، `/inquiry/injection`، `/materials`، `/inquiry/material` | `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` |
| ۴۸ | **تست قالب تزریق پلاستیک و شرایط تحویل قالب مشتری به کارخانه** | تجاری / راهنما | `/articles/injection-mold-trial-and-customer-handover-guide` | **پیش‌نویس آماده Strapi Blocks JSON (موج سوم — Issue #21)** (`docs/seo/drafts/issue-21-wave3/wave3-articles-blocks.json`) | `/injection-molding`، `/inquiry/injection`، `/terms`، `/contact` | `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` |
| ۴۹ | **تزریق قطعات پلاستیکی سنگین با دستگاه ۳۰۰ تا ۴۵۰ تن (تا ۱۵۰۰ گرم)** | تجاری / تخصصی | `/articles/heavy-plastic-injection-molding-300-to-450-ton` | **پیش‌نویس آماده Strapi Blocks JSON (موج سوم — Issue #21)** (`docs/seo/drafts/issue-21-wave3/wave3-articles-blocks.json`) | `/injection-molding`، `/materials/family/polyamide`، `/materials/family/polypropylene`، `/materials/polypropylene-pp-talc`، `/inquiry/injection` | `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` |
| ۵۰ | **راهنمای لجستیکی سفارش تزریق کارمزدی در جنوب تهران و کهریزک** | تجاری / محلی B2B | `/articles/south-tehran-kahrizak-contract-injection-logistics` | **پیش‌نویس آماده Strapi Blocks JSON (موج سوم — Issue #21)** (`docs/seo/drafts/issue-21-wave3/wave3-articles-blocks.json`) | `/injection-molding`، `/contact`، `/inquiry/injection`، `/privacy` | `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` |
| ۵۱ | **راهنمای خرید عمده لوازم پلاستیکی آشپزخانه مستقیم از کارخانه** | تجاری / خرید عمده B2B | `/articles/wholesale-plastic-kitchenware-factory-buying-guide` | **پیش‌نویس آماده Strapi Blocks JSON (موج سوم — Issue #21)** (`docs/seo/drafts/issue-21-wave3/wave3-articles-blocks.json`) | `/products`، `/products/all-purpose-liquid-dispenser`، `/products/spice-dispenser`، `/products/refrigerator-organizer`، `/inquiry/product` | `Blocked — نیازمند برداشت واقعی GSC / Keyword Planner` |

---

## ۳. وضعیت مسدودشده (Blocked) و پروتکل برداشت داده‌های واقعی (بدون حدس)

> **وضعیت ممیزی ۲۰۲۶-۱۲-۲۱ (Issue `#26`):** داده‌های واقعی **Google Search Console** (`sc-domain:toranjplastic.ir` — ۳ ماه اخیر) در تاریخ **۲۰۲۶-۱۲-۲۱** مستقیماً استخراج و در بخش ۴ ثبت شد. تکمیل حجم جست‌وجوی **Google Keyword Planner** همچنان **`Blocked`** است؛ زیرا هیچ خروجی یا دسترسی به Google Ads / Keyword Planner در محیط مخزن وجود ندارد.

| بخش ممیزی در Issue `#26` | وضعیت فعلی | توضیح / علت مسدودیت | پیش‌نیاز / اقدام بعدی |
|---|---|---|---|
| **برداشت واقعی `Performance -> Queries & Pages` از Google Search Console** | **تکمیل‌شده (`2026-12-21`)** | برداشت زنده از `sc-domain:toranjplastic.ir` (بازه ۳ ماهه؛ `23` کلیک، `150` ایمپرشن، `15.3%` CTR، رتبه میانگین `17.4`) | ثبت‌شده در بخش ۴ همین سند |
| **ثبت حجم جست‌وجوی واقعی از Google Keyword Planner** | `Blocked` | نبود دسترسی به حساب Google Ads / Keyword Planner یا خروجی واقعی کلمات هدف فارسی (لوکیشن ایران) | خروجی واقعی Keyword Planner (بازه `Avg. monthly searches` و `Competition`) برای ردیف‌های ۱ تا ۳۲ |
| **بهینه‌سازی CTR و رفع ایرادهای ایندکس بر پایه GSC** | **آماده اقدام** | صفحات با ایمپرشن بالا و CTR صفر (خوشه «اجرت هر ضرب تزریق پلاستیک») و دوگانگی `www` در GSC شناسایی شدند | تقویت لینک داخلی/متای خوشه اجرت تزریق، بررسی ریدایرکت `www` و افزودن `X-Robots-Tag: noindex` روی `/api/cms-media` |

### پروتکل اجرایی پس از دریافت خروجی واقعی (برای بستن حلقه داده‌ای Issue `#12` و `#26`)
1. خروجی `Performance -> Queries & Pages` مربوط به ۲۸ روز و ۳ ماه اخیر از GSC برای `https://toranjplastic.ir` استخراج و تاریخ دقیق برداشت ثبت شود. *(بازه ۳ ماهه در ۲۰۲۶-۱۲-۲۱ ثبت شد)*
2. خروجی واقعی **Google Keyword Planner** برای عبارت‌های هدف خوشه‌های الف، ب و ج (بدون تبدیل حدسی به عدد تک‌رقمی) استخراج شود.
3. در ستون **داده واقعی GSC / ابزار** برای ردیف‌های ۱ تا ۳۲، مقادیر واقعی `Impressions`، `Clicks`، `CTR`، `Average Position` (از GSC) و بازه جست‌وجوی ابزار (از Keyword Planner) با ذکر تاریخ برداشت جایگزین عبارت `Blocked` شوند.
4. صفحاتی که طبق گزارش واقعی GSC دارای `Impressions` بالا اما `CTR` پایین هستند، در اولویت بازنگری `metaTitle` و `metaDescription` قرار بگیرند.

---

## ۴. داده‌های واقعی Google Search Console (برداشت `2026-12-21` — ۳ ماه اخیر)

* **Property:** `sc-domain:toranjplastic.ir` (Web Search)
* **آمار کل ۳ ماهه:** `23` کلیک | `150` ایمپرشن | `15.3%` CTR میانگین | رتبه میانگین `17.4`
* **تفکیک دستگاه:** موبایل (`13` کلیک، `102` ایمپرشن، `12.7%` CTR، رتبه `13.5`) | دسکتاپ (`10` کلیک، `48` ایمپرشن، `20.8%` CTR، رتبه `25.5`)
* **سایت‌مپ:** `https://toranjplastic.ir/sitemap.xml` — وضعیت `Success` (`69` صفحه شناسایی‌شده؛ آخرین خوانش `2026-12-20`)

### ۴.۱. جدول کوئری‌های واقعی GSC (۱۴ کوئری ثبت‌شده)
| کوئری (Query) | Clicks | Impressions | CTR | Avg Position |
|---|---:|---:|---:|---:|
| `pa66-gf30` | `2` | `12` | `16.7%` | `5.2` |
| `pom-c` | `1` | `1` | `100%` | `5.0` |
| `نحوه محاسبه قیمت خدمات تزریق پلاستیک` | `0` | `5` | `0%` | `64.0` |
| `اجرت تزریق پلاستیک` | `0` | `5` | `0%` | `70.4` |
| `قیمت خدمات تزریق پلاستیک` | `0` | `5` | `0%` | `88.8` |
| `ضرب تزریق پلاستیک` | `0` | `3` | `0%` | `18.3` |
| `اجرت دستگاه تزریق پلاستیک` | `0` | `3` | `0%` | `36.0` |
| `نحوه محاسبه قیمت هر ضرب اجرت تزریق پلاستیک` | `0` | `3` | `0%` | `90.7` |
| `pa66 gf30` | `0` | `2` | `0%` | `6.0` |
| `قیمت هر ضرب تزریق پلاستیک` | `0` | `2` | `0%` | `24.5` |
| `pa 66 gf 30` | `0` | `1` | `0%` | `2.0` |
| `زمان هر ضرب تزریق پلاستیک` | `0` | `1` | `0%` | `9.0` |
| `pp gf30` | `0` | `1` | `0%` | `10.0` |
| `هزینه تزریق پلاستیک` | `0` | `1` | `0%` | `96.0` |

### ۴.۲. وضعیت ایندکس و یافته‌های فنی (`12/18/26`)
* **ایندکس‌شده:** `93` صفحه | **ایندکس‌نشده:** `187` صفحه:
  * `Crawled - currently not indexed`: `66` (شامل `/api/cms-media?url=...`، آدرس‌های `api.toranjplastic.ir/api/v1/media/public/.../detail` و مقالاتی مانند `/articles/masterbatch-pigment-selection`)
  * `Blocked by robots.txt`: `57` (عمدتاً `/inquiry/material?slug=...`، `/inquiry/injection?slug=...` و `/inquiry/product?slug=...`)
  * `Duplicate without user-selected canonical`: `27` (دوگانگی `www.toranjplastic.ir` و `toranjplastic.ir` + `?page=1`)
  * `Excluded by 'noindex' tag`: `14` | `Page with redirect`: `7` | `Alternate page with proper canonical tag`: `7` | `Duplicate, Google chose different canonical`: `4`
  * `Not found (404)`: `5` (شامل `/$` و `/&` روی هر دو دامنه و یک آدرس `api.toranjplastic.ir/.../detail`)
