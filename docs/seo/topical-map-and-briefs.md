# نقشه جامع اعتبار موضوعی (Topical Map) و بریف مقالات موج دوم

> **مرجع:** Issue `#9`، `#12`، `#13` و [seo-content-strategy.md](file:///c:/project/toranjplastic/docs/seo-content-strategy.md)
> **تاریخ:** ۲۰۲۶-۱۲-۰۷
> **فرآیند انتشار:** طبق مهارت [toranj-strapi-publishing](file:///c:/project/toranjplastic/.agents/skills/toranj-strapi-publishing/SKILL.md)، مقالات ابتدا با وضعیت **Draft** در Strapi v5 (به‌صورت Blocks JSON) ثبت و پس از بازبینی فنی منتشر می‌شوند. هیچ دیتاشیت، قیمت یا ادعای تأییدنشده‌ای تولید نمی‌شود.

---

## ۱. نقشه خوشه‌های موضوعی (Topical Map — ۷ خوشه)

| # | خوشه موضوعی | صفحه مادر (Pillar Page) | مقالات منتشرشده (موج اول) | مقالات موج دوم و سوم |
|---|---|---|---|---|
| **۱** | **تزریق پلاستیک کارمزدی و سفارش صنعتی** | `/injection-molding` | `contract-plastic-injection-molding-guide`، `injection-part-inquiry-checklist`، `injection-molding-cost-factors` | *(پوشش کامل؛ در آینده به‌روزرسانی بر اساس GSC)* |
| **۲** | **طراحی قطعه و عیب‌یابی فرایند تزریق** | `/injection-molding` | `plastic-part-design-for-injection`، `common-injection-molding-defects` | **موج دوم (Draft):** `injection-molding-process-parameters`، `masterbatch-pigment-selection` |
| **۳** | **قالب‌سازی، نگهداری قالب و دستگاه‌ها** | `/injection-molding` | `injection-machine-tonnage-selection`، `injection-mold-maintenance` | *(در اولویت بعدی: خشک‌کن، چیلر و آماده‌سازی مواد مهندسی)* |
| **۴** | **مواد اولیه عمومی (PP / PE / MFI)** | `/materials` و `/materials/family/polypropylene` | `pp-vs-pe-injection-molding`، `polymer-grade-mfi-guide` | **موج دوم (Draft):** `virgin-vs-recycled-polymer-materials` · **موج سوم (بریف آماده #۱۷):** `pp-types-homopolymer-gf30-talc-guide` |
| **۵** | **پلیمرهای مهندسی (PA / POM / PC / ABS)** | `/materials/family/polyamide`, `polyacetal`, `polycarbonate`, `acrylonitrile-butadiene-styrene` | *(فقط صفحات خانواده و زیرگرید)* | **موج دوم (Draft در Strapi):** `pa6-vs-pa66-glass-filled-polyamide`، `pom-homopolymer-vs-copolymer`، `pc-vs-abs-industrial-automotive-parts` |
| **۶** | **محصولات پلاستیکی ترنج و کاربردهای خانگی** | `/products` | `food-grade-plastic-kitchenware` | راهنمای سفارش عمده و بسته‌بندی محصولات کاتالوگ (فاز سوم) |
| **۷** | **بازار و عوامل قیمتی مواد اولیه** | `/materials` *(یا بخش آینده P2)* | — | منوط به تأیید منبع داده و سیاست قیمتی کسب‌وکار |

---

## ۲. وضعیت مقالات موج دوم (ثبت‌شده به‌صورت Draft در Strapi — شماره‌های ۱۱ تا ۱۶) و بریف موج سوم (#۱۷)

۶ مقاله موج دوم از بسته تحویل درایو پس از تبدیل به Strapi Blocks JSON و استخراج ۵ سؤال متداول برای هر مقاله، در وضعیت **Draft** ثبت و به جدول لینک‌های داخلی ([article-material-links.ts](file:///c:/project/toranjplastic/frontend/src/lib/article-material-links.ts)) متصل شده‌اند:

| # | Slug نهایی در Strapi | دسته‌بندی Strapi | کلمه کلیدی اصلی | لینک داخلی هدف در Frontend | وضعیت فعلی |
|---|---|---|---|---|---|
| **۱۱** | `pa6-vs-pa66-glass-filled-polyamide` | `مواد اولیه و پلیمرها` (`polymer-materials`) | `تفاوت PA6 و PA66` | `polyamide`، `pa6`، `pa66`، `pa6-gf30`، `pa66-gf30`، `/inquiry/material` | **ثبت‌شده به‌صورت Draft در Strapi** |
| **۱۲** | `pom-homopolymer-vs-copolymer` | `مواد اولیه و پلیمرها` (`polymer-materials`) | `تفاوت POM-H و POM-C` | `polyacetal`، `pom-h`، `pom-c`، `/materials`، `/inquiry/material` | **ثبت‌شده به‌صورت Draft در Strapi** |
| **۱۳** | `pc-vs-abs-industrial-automotive-parts` | `مواد اولیه و پلیمرها` (`polymer-materials`) | `مقایسه پلی‌کربنات و ABS` | `polycarbonate`، `polycarbonate-pc`، `acrylonitrile-butadiene-styrene`، `abs`، `/injection-molding` | **ثبت‌شده به‌صورت Draft در Strapi** |
| **۱۴** | `virgin-vs-recycled-polymer-materials` | `مواد اولیه و پلیمرها` (`polymer-materials`) | `تفاوت مواد پلیمری نو و بازیافتی` | `/materials`، `pp-general-purpose`، `abs`، `/products`، `/inquiry/material` | **ثبت‌شده به‌صورت Draft در Strapi** |
| **۱۵** | `injection-molding-process-parameters` | `فناوری و تولید` (`tech-production`) | `پارامترهای فرایند تزریق پلاستیک` | `/injection-molding`، `/inquiry/injection`، `/materials`، `polypropylene`، `polyamide` | **ثبت‌شده به‌صورت Draft در Strapi** |
| **۱۶** | `masterbatch-pigment-selection` | `فناوری و تولید` (`tech-production`) | `انتخاب مستربچ در تزریق پلاستیک` | `/injection-molding`، `pp-general-purpose`، `polycarbonate-pc`، `abs`، `/inquiry/injection` | **ثبت‌شده به‌صورت Draft در Strapi** |

---

### بریف موج سوم (#۱۷): انواع پلی‌پروپیلن تزریقی: تفاوت PP همه‌منظوره، PP GF30 و PP تالک‌دار
- **Slug پیشنهادی:** `pp-types-homopolymer-gf30-talc-guide`
- **دسته‌بندی Strapi:** `مواد اولیه و پلیمرها`
- **کلمه کلیدی اصلی:** `انواع پلی پروپیلن تزریقی و تفاوت PP GF30 و PP تالک` (`Search Intent`: Informational / Commercial)
- **پرسش ۱۰ خط اول:** در تولید قطعات پلاستیکی با پایه PP، چه تفاوتی بین پلی‌پروپیلن همه‌منظوره، تقویت‌شده با الیاف شیشه (GF30) و پرشده با تالک وجود دارد؟
- **ساختار پیشنهادی H2 / H3:**
  - `H2`: جایگاه پلی‌پروپیلن در تزریق پلاستیک (سبکی، مقاومت شیمیایی، لولای یکپارچه)
  - `H2`: مقایسه سه زیرگرید اصلی در ترنج پلاستیک (همه‌منظوره، PP GF30، PP Talc)
  - `H2`: انتخاب درست برای قطعات بزرگ و تخت در برابر قطعات سازه‌ای سبک
  - `H2`: نکات تزریق (جمع‌شدگی، رطوبت‌پذیری پرکننده‌ها، کنترل تاب‌برداشتن)
- **FAQ (۳ سؤال):** کدام گزینه تاب‌برداشتن کمتری در سطوح بزرگ دارد؟ آیا PP ساده نیاز به خشک‌کردن دارد؟ کدام نوع برای قطعات خودرویی استفاده می‌شود؟
- **لینک داخلی هدف:** `/materials/family/polypropylene`، `/materials/polypropylene-pp-general-purpose`، `/materials/polypropylene-pp-gf30`، `/materials/polypropylene-pp-talc`، `/inquiry/material`

---

## ۳. وضعیت پایش تبدیل (Conversion Tracking)
- در حال حاضر فایل [analytics.ts](file:///c:/project/toranjplastic/frontend/src/lib/analytics.ts) رویدادهای بدون PII را روی دکمه‌های CTA داخل مقالات (`article_cta_inquiry_click`، `article_cta_phone_click`، `article_cta_whatsapp_click`) با Umami ثبت می‌کند.
- **گام پیشنهادی بعدی (در یک PR کوچک آینده):** گسترش اختیاری همین الگوی ایمن برای دکمه‌های اصلی تبدیل در صفحات `/materials`, `/injection-molding` و `/contact` به‌طوری که در غیاب Umami هیچ خطا یا تغییر رفتاری رخ ندهد.
