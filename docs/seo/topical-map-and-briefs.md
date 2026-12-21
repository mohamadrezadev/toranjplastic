# نقشه جامع اعتبار موضوعی (Topical Map) و بریف مقالات موج دوم و سوم

> **مرجع:** Issue `#9`، `#12`، `#13`، `#25`، `#21` و [seo-content-strategy.md](file:///c:/project/toranjplastic/docs/seo-content-strategy.md)
> **تاریخ به‌روزرسانی:** ۲۰۲۶-۱۲-۲۱
> **فرآیند انتشار:** طبق مهارت [toranj-strapi-publishing](file:///c:/project/toranjplastic/.agents/skills/toranj-strapi-publishing/SKILL.md)، مقالات ابتدا با وضعیت **Draft** در Strapi v5 (به‌صورت Blocks JSON) ثبت و پس از بازبینی فنی منتشر می‌شوند. هیچ دیتاشیت، قیمت، MOQ یا ادعای تأییدنشده‌ای تولید نمی‌شود.

---

## ۱. نقشه خوشه‌های موضوعی (Topical Map — ۷ خوشه)

| # | خوشه موضوعی | صفحه مادر (Pillar Page) | مقالات منتشرشده (موج اول) | مقالات موج دوم و سوم |
|---|---|---|---|---|
| **۱** | **تزریق پلاستیک کارمزدی و سفارش صنعتی** | `/injection-molding` | `contract-plastic-injection-molding-guide`، `injection-part-inquiry-checklist`، `injection-molding-cost-factors` | **موج سوم (پیش‌نویس Blocks JSON آماده):** `injection-molding-per-shot-rate-calculation`، `south-tehran-kahrizak-contract-injection-logistics` |
| **۲** | **طراحی قطعه و عیب‌یابی فرایند تزریق** | `/injection-molding` | `plastic-part-design-for-injection`، `common-injection-molding-defects` | **موج دوم (منتشرشده):** `injection-molding-process-parameters`، `masterbatch-pigment-selection` · **موج سوم (پیش‌نویس Issue #25 آماده):** `polymer-shrinkage-injection-molding-guide` |
| **۳** | **قالب‌سازی، نگهداری قالب و دستگاه‌ها** | `/injection-molding` | `injection-machine-tonnage-selection`، `injection-mold-maintenance` | **موج سوم (پیش‌نویس Issue #25 آماده):** `polymer-drying-moisture-control-injection-molding` · **موج سوم (پیش‌نویس Blocks JSON آماده):** `injection-mold-trial-and-customer-handover-guide`، `heavy-plastic-injection-molding-300-to-450-ton` |
| **۴** | **مواد اولیه عمومی (PP / PE / MFI)** | `/materials` و `/materials/family/polypropylene` | `pp-vs-pe-injection-molding`، `polymer-grade-mfi-guide` | **موج دوم (منتشرشده):** `virgin-vs-recycled-polymer-materials` · **Issue #25 (منتشرشده):** `pp-types-homopolymer-gf30-talc-guide`، `polymer-granule-buying-guide-virgin-recycled-compound` |
| **۵** | **پلیمرهای مهندسی (PA / POM / PC / ABS)** | `/materials/family/polyamide`، `/materials/family/polyacetal`، `/materials/family/polycarbonate`، `/materials/family/acrylonitrile-butadiene-styrene` | *(فقط صفحات خانواده و زیرگرید)* | **موج دوم (منتشرشده در Strapi):** `pa6-vs-pa66-glass-filled-polyamide`، `pom-homopolymer-vs-copolymer`، `pc-vs-abs-industrial-automotive-parts` · **موج سوم (پیش‌نویس Issue #25 آماده):** `heat-impact-resistant-engineering-plastics-metal-replacement` |
| **۶** | **محصولات پلاستیکی ترنج و کاربردهای خانگی** | `/products` | `food-grade-plastic-kitchenware` | **موج سوم (پیش‌نویس Blocks JSON آماده):** `wholesale-plastic-kitchenware-factory-buying-guide` |
| **۷** | **بازار و عوامل قیمتی مواد اولیه** | `/materials` *(یا بخش آینده P2)* | — | منوط به تأیید منبع داده و سیاست قیمتی کسب‌وکار |

---

## ۲. وضعیت مقالات موج دوم (منتشرشده — ۱۱ تا ۱۶)، بسته Issue #25 (۱۷ تا ۲۱) و بریف‌های موج سوم (۲۲ تا ۲۶)

۶ مقاله موج دوم از بسته تحویل درایو پس از تبدیل به Strapi Blocks JSON و استخراج ۵ سؤال متداول برای هر مقاله، در Strapi **منتشر** شده‌اند و به جدول لینک‌های داخلی ([article-material-links.ts](file:///c:/project/toranjplastic/frontend/src/lib/article-material-links.ts)) متصل‌اند (اسلاگ‌های کوتاه‌شده قدیمی در جدول زیر با مسیرهای کانونیکال `material-families.ts` همسان‌سازی شده‌اند):

| # | Slug نهایی در Strapi | دسته‌بندی Strapi | کلمه کلیدی اصلی | لینک داخلی هدف در Frontend | وضعیت فعلی |
|---|---|---|---|---|---|
| **۱۱** | `pa6-vs-pa66-glass-filled-polyamide` | `مواد اولیه و پلیمرها` (`polymer-materials`) | `تفاوت PA6 و PA66` | `/materials/family/polyamide`، `/materials/polyamide-pa6`، `/materials/polyamide-pa66`، `/materials/polyamide-pa6-gf30`، `/materials/polyamide-pa66-gf30`، `/inquiry/material` | **منتشرشده** |
| **۱۲** | `pom-homopolymer-vs-copolymer` | `مواد اولیه و پلیمرها` (`polymer-materials`) | `تفاوت POM-H و POM-C` | `/materials/family/polyacetal`، `/materials/polyacetal-pom-h`، `/materials/polyacetal-pom-c`، `/materials`، `/inquiry/material` | **منتشرشده** |
| **۱۳** | `pc-vs-abs-industrial-automotive-parts` | `مواد اولیه و پلیمرها` (`polymer-materials`) | `مقایسه پلی‌کربنات و ABS` | `/materials/family/polycarbonate`، `/materials/polycarbonate-pc`، `/materials/family/acrylonitrile-butadiene-styrene`، `/materials/abs`، `/injection-molding` | **منتشرشده** |
| **۱۴** | `virgin-vs-recycled-polymer-materials` | `مواد اولیه و پلیمرها` (`polymer-materials`) | `تفاوت مواد پلیمری نو و بازیافتی` | `/materials`، `/materials/polypropylene-pp-general-purpose`، `/materials/abs`، `/products`، `/inquiry/material` | **منتشرشده** |
| **۱۵** | `injection-molding-process-parameters` | `فناوری و تولید` (`tech-production`) | `پارامترهای فرایند تزریق پلاستیک` | `/injection-molding`، `/inquiry/injection`، `/materials`، `/materials/family/polypropylene`، `/materials/family/polyamide` | **منتشرشده** |
| **۱۶** | `masterbatch-pigment-selection` | `فناوری و تولید` (`tech-production`) | `انتخاب مستربچ در تزریق پلاستیک` | `/injection-molding`، `/materials/polypropylene-pp-general-purpose`، `/materials/polycarbonate-pc`، `/materials/abs`، `/inquiry/injection` | **منتشرشده** |

### وضعیت مقالات بسته Issue #25 (شماره‌های ۱۷ تا ۲۱)

| # | Slug در Strapi و کد | دسته‌بندی Strapi | لینک داخلی هدف در Frontend (`article-material-links.ts`) | وضعیت فعلی |
|---|---|---|---|---|
| **۱۷** | `pp-types-homopolymer-gf30-talc-guide` | `مواد اولیه پلیمری` (`polymer-materials`) | `/materials/family/polypropylene`، `/materials/polypropylene-pp-general-purpose`، `/materials/polypropylene-pp-gf30`، `/materials/polypropylene-pp-talc`، `/inquiry/material` | **منتشرشده (Issue #25)** |
| **۱۸** | `polymer-granule-buying-guide-virgin-recycled-compound` | `مواد اولیه پلیمری` (`polymer-materials`) | `/materials`، `/materials/polypropylene-pp-general-purpose`، `/materials/polypropylene-pp-talc`، `/materials/abs`، `/inquiry/material` | **منتشرشده (Issue #25 — ارجاع متقابل)** *(توضیح تفاوت گرانول، پرک آسیابی و کامپاند پلیمری برای خریداران بازار ایران بدون ادعای قیمت/موجودی)* |
| **۱۹** | `polymer-drying-moisture-control-injection-molding` | `مواد اولیه پلیمری` (`polymer-materials`) | `/materials/family/polyamide`، `/materials/polyamide-pa6`، `/materials/polyamide-pa66`، `/materials/polycarbonate-pc`، `/materials/abs`، `/materials/polyacetal-pom-c`، `/inquiry/material` | **پیش‌نویس Strapi Blocks JSON آماده** (`docs/seo/drafts/issue-25-articles-blocks.json` — منتظر کاور `.webp` و آپلود Strapi) |
| **۲۰** | `polymer-shrinkage-injection-molding-guide` | `مواد اولیه پلیمری` (`polymer-materials`) | `/materials`، `/materials/family/polypropylene`، `/materials/polypropylene-pp-talc`، `/materials/family/polyacetal`، `/materials/family/polyamide`، `/materials/abs` | **پیش‌نویس Strapi Blocks JSON آماده** (`docs/seo/drafts/issue-25-articles-blocks.json` — منتظر کاور `.webp` و آپلود Strapi) |
| **۲۱** | `heat-impact-resistant-engineering-plastics-metal-replacement` | `مواد اولیه پلیمری` (`polymer-materials`) | `/materials/polyamide-pa66-gf30`، `/materials/polyamide-pa6-gf30`، `/materials/polypropylene-pp-gf30`، `/materials/polycarbonate-pc`، `/materials/polyacetal-pom-h`، `/inquiry/material` | **پیش‌نویس Strapi Blocks JSON آماده** (`docs/seo/drafts/issue-25-articles-blocks.json` — منتظر کاور `.webp` و آپلود Strapi) |

---

### بریف مرجع (#۱۷ — منتشرشده در Issue #25): انواع پلی‌پروپیلن تزریقی: تفاوت PP همه‌منظوره، PP GF30 و PP تالک‌دار
- **Slug:** `pp-types-homopolymer-gf30-talc-guide` *(منتشرشده روی سایت زنده طبق Issue `#25`)*
- **دسته‌بندی Strapi:** `مواد اولیه پلیمری` (`polymer-materials`)
- **کلمه کلیدی اصلی:** `انواع پلی پروپیلن تزریقی و تفاوت PP GF30 و PP تالک` (`Search Intent`: Informational / Commercial)
- **پرسش ۱۰ خط اول:** در تولید قطعات پلاستیکی با پایه PP، چه تفاوتی بین پلی‌پروپیلن همه‌منظوره، تقویت‌شده با الیاف شیشه (GF30) و پرشده با تالک وجود دارد؟
- **ساختار H2 / H3:**
  - `H2`: جایگاه پلی‌پروپیلن در تزریق پلاستیک (سبکی، مقاومت شیمیایی، لولای یکپارچه)
  - `H2`: مقایسه سه زیرگرید اصلی در ترنج پلاستیک (همه‌منظوره، PP GF30، PP Talc)
  - `H2`: انتخاب درست برای قطعات بزرگ و تخت در برابر قطعات سازه‌ای سبک
  - `H2`: نکات تزریق (جمع‌شدگی، رطوبت‌پذیری پرکننده‌ها، کنترل تاب‌برداشتن)
- **FAQ (۳ سؤال):** کدام گزینه تاب‌برداشتن کمتری در سطوح بزرگ دارد؟ آیا PP ساده نیاز به خشک‌کردن دارد؟ کدام نوع برای قطعات خودرویی استفاده می‌شود؟
- **لینک داخلی هدف:** `/materials/family/polypropylene`، `/materials/polypropylene-pp-general-purpose`، `/materials/polypropylene-pp-gf30`، `/materials/polypropylene-pp-talc`، `/inquiry/material`

---

### بریف موج سوم (#۲۲): اجرت هر ضرب تزریق پلاستیک چگونه محاسبه می‌شود؟
- **Slug پیشنهادی:** `injection-molding-per-shot-rate-calculation` *(پیش‌نویس آماده در `docs/seo/drafts/issue-21-wave3/wave3-articles-blocks.json`)*
- **دسته‌بندی Strapi:** `فناوری و تولید` (`tech-production`)
- **کلمه کلیدی اصلی:** `اجرت هر ضرب تزریق پلاستیک` (`Search Intent`: Commercial)
- **پرسش ۱۰ خط اول:** چرا برای تزریق پلاستیک کارمزدی عدد ثابت واحدی وجود ندارد و تفاوت مدل محاسبه ضربی، ساعتی و وزنی در برآورد هزینه سفارش چیست؟
- **ساختار پیشنهادی H2 / H3:**
  - `H2`: چرا اجرت هر ضرب تزریق پلاستیک برای همه قطعات یکسان نیست؟
  - `H2`: مقایسه سه مدل رایج محاسبه اجرت (ضربی، ساعتی، وزنی) بدون عددسازی
  - `H2`: ۶ عامل فنی تعیین‌کننده در پیش‌فاکتور رسمی ترنج پلاستیک (جنس مواد، وزن قطعه، زمان سیکل، تعداد کویته، تناژ ۸۰ تا ۴۵۰ تن، تیراژ)
  - `H2`: تفاوت سناریوی تأمین مواد اولیه توسط مشتری یا ترنج پلاستیک
  - `H2`: چک‌لیست اطلاعات لازم برای دریافت پیش‌فاکتور دقیق
- **FAQ (۴ سؤال):** آیا می‌توان اجرت هر ضرب را بدون دیدن مشخصات قالب اعلام کرد؟ تفاوت مدل ساعتی و ضربی در چیست؟ اگر مواد اولیه را مشتری ارسال کند چه تغییری در پیش‌فاکتور رخ می‌دهد؟ آیا حداقل تیراژ ثابت برای همه قالب‌ها یکسان است؟
- **لینک داخلی هدف:** `/injection-molding`، `/inquiry/injection`، `/materials`، `/inquiry/material`

### بریف موج سوم (#۲۳): تست قالب تزریق پلاستیک و شرایط تحویل قالب مشتری به کارخانه
- **Slug پیشنهادی:** `injection-mold-trial-and-customer-handover-guide` *(پیش‌نویس آماده در `docs/seo/drafts/issue-21-wave3/wave3-articles-blocks.json`)*
- **دسته‌بندی Strapi:** `فناوری و تولید` (`tech-production`)
- **کلمه کلیدی اصلی:** `تست قالب تزریق پلاستیک و تحویل قالب مشتری` (`Search Intent`: Commercial / Informational)
- **پرسش ۱۰ خط اول:** پیش از ارسال قالب آماده مشتری به کارخانه ترنج پلاستیک چه مدارک و بررسی‌هایی لازم است و مراحل تحویل رسمی با رسید انبار و تست اولیه قبل از تیراژ چگونه انجام می‌شود؟
- **ساختار پیشنهادی H2 / H3:**
  - `H2`: مرز شفاف خدمات ترنج: تولید با قالب آماده مشتری (بدون طراحی یا ساخت قالب)
  - `H2`: چک‌لیست آماده‌سازی قالب پیش از ارسال به کارخانه کهریزک (ابعاد کفشک، رینگ، کویته، خنک‌کاری، اجکتور)
  - `H2`: فرآیند تحویل رسمی قالب با برگه رسید انبار و امانت‌داری صنعتی
  - `H2`: تست اولیه (Trial) و نمونه‌گیری پیش از ورود به تولید تیراژ
  - `H2`: نکات نگهداری و عودت قالب پس از اتمام سفارش
- **FAQ (۴ سؤال):** آیا ترنج پلاستیک ساخت یا طراحی قالب هم انجام می‌دهد؟ هنگام تحویل قالب مشتری چه رسیدی صادر می‌شود؟ چرا تست اولیه پیش از تیراژ ضروری است؟ برای استعلام تست و تولید با قالب مشتری چه اطلاعاتی ارسال کنیم؟
- **لینک داخلی هدف:** `/injection-molding`، `/inquiry/injection`، `/terms`، `/contact`

### بریف موج سوم (#۲۴): تزریق قطعات پلاستیکی سنگین با دستگاه ۳۰۰ تا ۴۵۰ تن (تا ۱۵۰۰ گرم)
- **Slug پیشنهادی:** `heavy-plastic-injection-molding-300-to-450-ton` *(پیش‌نویس آماده در `docs/seo/drafts/issue-21-wave3/wave3-articles-blocks.json`)*
- **دسته‌بندی Strapi:** `فناوری و تولید` (`tech-production`)
- **کلمه کلیدی اصلی:** `تزریق قطعات پلاستیکی سنگین ۴۵۰ تن ۱۵۰۰ گرم` (`Search Intent`: Commercial)
- **پرسش ۱۰ خط اول:** چه قطعاتی به دستگاه‌های تزریق ۳۰۰ تا ۴۵۰ تن نیاز دارند و چه معیارهایی (مساحت تصویرشده، وزن شات تا ۱۵۰۰ گرم، ابعاد صفحه قالب و نوع پلیمر) امکان‌پذیری تولید را تعیین می‌کند؟
- **ساختار پیشنهادی H2 / H3:**
  - `H2`: تفاوت تناژ بستن قالب (۳۰۰ تا ۴۵۰ تن) و ظرفیت تزریق تا ۱۵۰۰ گرم
  - `H2`: کدام قطعات صنعتی و مصرفی در بازه دستگاه‌های سنگین کارخانه کهریزک قرار می‌گیرند؟
  - `H2`: انتخاب پلیمر مناسب در قطعات سنگین (خانواده‌های PA، PP، ABS و PC)
  - `H2`: چالش‌های فنی قطعات سنگین و پهن (تاب‌برداشتن، فرورفتگی، کنترل سیکل)
  - `H2`: اطلاعات لازم برای استعلام تولید قطعات نیمه‌سنگین و سنگین
- **FAQ (۴ سؤال):** آیا دستگاه ۴۵۰ تن برای هر قطعه زیر ۱۵۰۰ گرم مناسب است؟ چرا مساحت تصویرشده قطعه به اندازه وزن شات اهمیت دارد؟ چه موادی در قطعات سنگین بیشتر استفاده می‌شوند؟ برای قطعات سنگین که نباید تاب بردارند چه زیرگریدی بررسی می‌شود؟
- **لینک داخلی هدف:** `/injection-molding`، `/materials/family/polyamide`، `/materials/family/polypropylene`، `/materials/polypropylene-pp-talc`، `/inquiry/injection`

### بریف موج سوم (#۲۵): راهنمای لجستیکی سفارش تزریق کارمزدی در محدوده جنوب تهران و کهریزک
- **Slug پیشنهادی:** `south-tehran-kahrizak-contract-injection-logistics` *(پیش‌نویس آماده در `docs/seo/drafts/issue-21-wave3/wave3-articles-blocks.json`)*
- **دسته‌بندی Strapi:** `فناوری و تولید` (`tech-production`)
- **کلمه کلیدی اصلی:** `تزریق پلاستیک کارمزدی جنوب تهران و کهریزک` (`Search Intent`: Commercial / Local B2B)
- **پرسش ۱۰ خط اول:** همکاری با یک کارخانه تزریق پلاستیک مستقر در کهریزک برای کارفرمایان شمس‌آباد، چهاردانگه و جنوب تهران چه مزیت‌های لجستیکی در ارسال قالب، تأمین مواد و تحویل قطعات دارد؟
- **ساختار پیشنهادی H2 / H3:**
  - `H2`: جایگاه صنعتی کهریزک برای کارفرمایان شمس‌آباد، چهاردانگه و تهران
  - `H2`: نشانی دقیق، ساعات پذیرش و کانال‌های هماهنگی رسمی ترنج پلاستیک
  - `H2`: برنامه هماهنگی ارسال قالب، مواد اولیه و بارگیری قطعات درب کارخانه
  - `H2`: ثبت غیرحضوری استعلام و محرمانگی نقشه‌ها و طرح‌های صنعتی پیش از مراجعه
- **FAQ (۳ سؤال):** نشانی و ساعات کاری کارخانه ترنج پلاستیک در کهریزک چیست؟ آیا پیش از ارسال حضوری قالب باید استعلام ثبت کرد؟ آیا برای شهرها یا شهرک‌های صنعتی اطراف نیاز به مراجعه متعدد است؟
- **لینک داخلی هدف:** `/injection-molding`، `/contact`، `/inquiry/injection`، `/privacy`

### بریف موج سوم (#۲۶): راهنمای خرید عمده لوازم پلاستیکی آشپزخانه مستقیم از کارخانه
- **Slug پیشنهادی:** `wholesale-plastic-kitchenware-factory-buying-guide` *(پیش‌نویس آماده در `docs/seo/drafts/issue-21-wave3/wave3-articles-blocks.json`)*
- **دسته‌بندی Strapi:** `راهنمای استعلام و سفارش` (`order-inquiry-guides`)
- **کلمه کلیدی اصلی:** `خرید عمده لوازم پلاستیکی آشپزخانه مستقیم از کارخانه` (`Search Intent`: Commercial)
- **پرسش ۱۰ خط اول:** بنکداران، پخش‌کننده‌ها و فروشگاه‌های لوازم خانه و آشپزخانه چگونه می‌توانند بدون واسطه، محصولات کاتالوگ ترنج پلاستیک را به‌صورت عمده استعلام گرفته و پیش‌فاکتور رسمی دریافت کنند؟
- **ساختار پیشنهادی H2 / H3:**
  - `H2`: مزایای تأمین عمده مستقیم از کارخانه برای بنکداران و مراکز پخش (بدون واسطه و پیش‌فاکتور رسمی)
  - `H2`: سبد محصولات آشپزخانه ترنج پلاستیک در کاتالوگ رسمی
  - `H2`: معیارهای کیفی و بهداشتی در سفارش عمده ظروف تماس با غذا (بدون ادعای شماره گواهی تأییدنشده)
  - `H2`: گام‌به‌گام ثبت استعلام عمده، بررسی تیراژ و رنگ‌بندی تا صدور پیش‌فاکتور
- **FAQ (۴ سؤال):** چرا قیمت و حداقل تیراژ ثابت در صفحه محصولات نمایش داده نمی‌شود؟ آیا فروش تکی یا خرده‌فروشی انجام می‌شود؟ برای دریافت سریع‌تر پیش‌فاکتور عمده چه اطلاعاتی ارسال کنیم؟ آیا امکان سفارش با رنگ‌بندی متنوع وجود دارد؟
- **لینک داخلی هدف:** `/products`، `/products/all-purpose-liquid-dispenser`، `/products/spice-dispenser`، `/products/refrigerator-organizer`، `/inquiry/product`

---

## ۳. ممیزی صفحات کم‌محتوای کاتالوگ و چک‌لیست مشخصات مالک (Thin Content Audit)

بررسی فایل‌های کاتالوگ و دیتابیس مخزن نشان می‌دهد که برای رفع **Thin Content** در صفحات جزئیات کاتالوگ (بند ۳.۱ Issue `#21`) وضعیت زیر برقرار است *(تغییر `migration.sql` یا ساخت اعداد بدون تأیید مالک ممنوع است)*:

1. **جدول `Product` در `backend/prisma/migrations/20261011113000_catalog_products/migration.sql`:**
   - ۹ ردیف با فیلد `specifications` برابر `'[]'::jsonb` و متن توضیح کوتاه کاتالوگی seed شده‌اند (محافظت‌شده با تست `backend/src/content/catalog-products-migration.spec.ts`):
     - **۳ محصول فعال آشپزخانه (`/products/<slug>`):** `all-purpose-liquid-dispenser`، `spice-dispenser`، `refrigerator-organizer`
     - **۶ محصول نظافتی قدیم که با ریدایرکت ۳۰۱ در `frontend/next.config.ts` (خطوط ۱۳۱–۱۳۸) به `/injection-molding/<slug>` منتقل شده‌اند:** `car-wash-hose-connector`، `broom-head-base`، `broom-bushing`، `toilet-brush`، `broom-head`، `pedal-bin`
2. **اسکریپت `scripts/seed-catalog-data.mjs`:**
   - شامل ۳ ردیف `Material` (`polypropylene-homopolymer`، `polypropylene-copolymer`، `high-density-polyethylene`) و ۱ ردیف `InjectionService` (`precision-injection`) است؛ در حالی که ۵ خانواده و ۱۱ زیرگرید کانونیکال در `frontend/src/lib/material-families.ts` تعریف شده‌اند و اقلام تکمیلی زنده (مانند `/injection-molding/thermostat-housing-405` یا صفحات گرید در دیتابیس تولید) از طریق `/admin/*` روی PostgreSQL زنده مدیریت می‌شوند.
3. **چک‌لیست پیش‌نیاز مالک برای تکمیل در محیط زنده (`/admin/*` — وضعیت کنونی: `Blocked`):**
   - **محصولات آشپزخانه (`/products/[slug]`):** ابعاد دقیق (طول×عرض×ارتفاع یا حجم اسمی تأییدشده)، جنس بدنه/درپوش، رنگ‌بندی قابل سفارش، نحوه بسته‌بندی کارتن/بسته، MOQ تأییدشده (در صورت تمایل به انتشار).
   - **خدمات/نمونه‌کارهای تزریق (`/injection-molding/[slug]`):** نوع پلیمر متداول قطعه، وزن تقریبی قطعه تأییدشده، تناژ دستگاه متناسب، مدل همکاری (قالب مشتری / نمونه‌کار).
   - **مواد اولیه (`/materials/[slug]`):** بازه MFI تأییدشده هر گرید عرضه‌شونده، گرید/پتروشیمی مرجع در صورت تأیید، فایل یا خلاصه CoA قابل استناد.

---

## ۴. وضعیت پایش تبدیل (Conversion Tracking)

- **وضعیت فعلی پیاده‌سازی در کد فرانت‌اند:**
  - رویدادهای بدون PII داخل مقالات (`article_cta_inquiry_click`، `article_cta_phone_click`، `article_cta_whatsapp_click`) در [analytics.ts](file:///c:/project/toranjplastic/frontend/src/lib/analytics.ts) و کامپوننت `ArticleLeadCta` (`frontend/src/components/content/ArticleLeadCta.tsx`) فعال هستند.
  - همچنین ردیابی کلیک‌های تجاری کاتالوگ (`catalog_cta_inquiry_click` با کامپوننت `TrackedCatalogButton`) روی صفحات `/injection-molding`، `/materials` و `/products` پیاده‌سازی شده و در غیاب اسکریپت Umami به‌صورت ایمن no-op عمل می‌کند.
- **گام باقیمانده در Issue `#21` بخش ۵.۱ (`Blocked`):** بررسی داده‌های واقعی Umami در محیط زنده و بهینه‌سازی متن/جایگذاری CTA در صفحات دارای ورودی بالا و استعلام پایین، تا زمان دسترسی به گزارش واقعی Umami و خروجی GSC در وضعیت **`Blocked`** قرار دارد.
