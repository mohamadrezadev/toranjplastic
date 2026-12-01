# PRD استراتژی محتوا، سئو و ارتقای مقالات (Strapi + Next.js + MCP)

> **شناسه:** TORANJ-PRD-SEO-CONTENT-001
> **نسخه:** 1.0 — پیش‌نویس برای بررسی و ثبت در OpenSpec
> **تاریخ:** 2026-12-01 / ۱۴۰۵-۰۹-۱۰
> **محصول:** Toranj Plastic — کاتالوگ صنعتی، خدمات تزریق پلاستیک و استعلام B2B
> **مبنای کد:** `08d6c13dd0dbcb4bafac39d09223bbc328d8e315`
> **مرجع ایشوهای GitHub:** Issue `#6` (`[SEO & Content] طراحی استراتژی محتوایی، ارتقای CMS و ایمن‌سازی انتشار مقالات`) و موارد فنی هم‌پوشان در Issue `#7` («سئو و دیده‌شدن در گوگل و هوش مصنوعی برای صفحات مقاله (لیدسازی)»)

---

## 1. مسئله و هدف

وب‌سایت ترنج پلاستیک اکنون زیرساخت اولیه مقالات را روی **Strapi 5 + Next.js + Strapi MCP** دارد، اما در بررسی کد فعلی مشخص شد که برای جذب مشتری صنعتی (B2B)، رتبه‌گیری ارگانیک، دیده‌شدن در موتورهای پاسخ‌دهی هوش مصنوعی و تبدیل بازدیدکننده به استعلام (`/inquiry`) خلأهای زیر وجود دارد:

1. **نبود سند مرجع استراتژی محتوا و SEO:** مسیر `docs/seo-content-strategy.md` وجود ندارد و نقشه کلمات کلیدی، خوشه‌های موضوعی، تقویم محتوا و چک‌لیست تحریریه مستند نشده‌اند.
2. **محدودیت مدل `Article` در Strapi:** در [schema.json](file:///c:/project/toranjplastic/cms/src/api/article/content-types/article/schema.json) فقط فیلدهای پایه (`title`, `slug`, `summary`, `body`, `featuredImage`, `category`, `tags`, `seo`) تعریف شده و داده‌های اعتبار تحریریه/فنی (`Author`، بازبین فنی، منابع، FAQ ساختاریافته، سطح تخصصی، Search Intent و لینک به خدمات/محصولات مرتبط) وجود ندارند.
3. **رندر ساده بدنه مقاله در فرانت‌اند:** در [ContentPage.tsx](file:///c:/project/toranjplastic/frontend/src/components/content/ContentPage.tsx#L228-L236) کامپوننت `PreservedText` متن را فقط با `\n{2,}` به پاراگراف می‌شکند و از `H2`/`H3`، فهرست، جدول، لینک، تصویر درون‌متنی و فهرست مطالب (TOC) پشتیبانی نمی‌کند.
4. **کمبودهای سئوی فنی و AI Visibility:**
   - در [content-metadata.ts](file:///c:/project/toranjplastic/frontend/src/lib/content-metadata.ts#L28-L36) مقدار `openGraph.type` به‌صورت ثابت `"website"` است و برای صفحات مقاله `"article"` نیست.
   - در [articles/[slug]/page.tsx](file:///c:/project/toranjplastic/frontend/src/app/(public)/(content)/articles/[slug]/page.tsx#L19-L38) اسکیمای `Article` فاقد `dateModified` (نگاشت `updatedAt` در [strapi.ts](file:///c:/project/toranjplastic/frontend/src/lib/strapi.ts#L122-L145) نیز انجام نمی‌شود) و `mainEntityOfPage` است و `BreadcrumbList`، `FAQPage` و `Organization`/`LocalBusiness` سراسری وجود ندارند.
   - فایل `frontend/public/llms.txt` وجود ندارد و ربات‌های جستجوی AI در [robots.ts](file:///c:/project/toranjplastic/frontend/src/app/robots.ts) صراحتاً تعریف نشده‌اند.
   - باکس فراخوان استعلام (`/inquiry` و تماس) در میانه و انتهای مقاله و ردیابی privacy-conscious تبدیل وجود ندارد.
5. **ریسک ایمنی و محیط در Strapi MCP:** در [tools/strapi-mcp/src/index.ts](file:///c:/project/toranjplastic/tools/strapi-mcp/src/index.ts#L123-L281) ابزار `strapi_create_article` به‌صورت پیش‌فرض `status: "published"` دارد، URL خروجی را روی `http://localhost:3000` سخت‌کد کرده، جستجو را فقط به `title` محدود کرده، ابزار حذف بدون محافظت در دسترس است و هیچ تستی برای MCP وجود ندارد.

**هدف نهایی:** ارتقای یکپارچه استراتژی محتوا، مدل داده Strapi، رندر امن Rich Text، سئوی فنی/AI و گردش کار امن انتشار MCP به‌گونه‌ای که بدون تغییر معماری کلی (Next.js + Strapi 5 + Strapi MCP)، ترافیک ارگانیک هدفمند B2B به استعلام واقعی در `/inquiry` تبدیل شود.

---

## 2. اصول غیرقابل‌مذاکره و خارج از دامنه (Non-Goals)

طبق `AGENTS.md` و قرارداد محصول v1:

- **فروشگاه نیست:** سبد خرید، پرداخت آنلاین، موجودی زنده، سبد استعلام قیمتی یا محاسبه خودکار قیمت تزریق پلاستیک در مقالات و CTAها ممنوع است.
- **منع ادعای تأییدنشده:** هیچ قیمت، ظرفیت تولید، زمان تحویل، گواهی، خواص پلیمر، پارامتر فرایند (دما/فشار) یا آمار رقیب/حجم جستجو بدون منبع معتبر و تأیید انسانی نمایش داده نمی‌شود.
- **منع تولید انبوه کم‌ارزش:** انتشار خودکار یا انبوه مقالات AI بدون بازبینی فنی و ویراستاری ممنوع است.
- **حریم خصوصی و امنیت:** صفحات خصوصی (`/admin`، `/auth/`، `/account`، `/inquiry`) همچنان `noindex` / `no-store` می‌مانند؛ رویدادهای تبدیل در مقالات بدون ذخیره داده شخصی (PII) و به‌صورت privacy-conscious ثبت می‌شوند.
- **معماری پایدار:** تغییر به CMS جدید، بازنویسی کل فرانت‌اند یا دور زدن مرزهای Astryx / RTL / Mobile-First (عرض‌های 360، 390، 768 و 1280) خارج از دامنه است.

---

## 3. دامنه و معماری راه‌حل

```text
Keyword & Strategy (docs/seo-content-strategy.md)
        |
        v
AI Draft / Editor ---> Strapi MCP (draft-only default, validation, SITE_URL)
                            |
                            v
                    Strapi 5 CMS (Article + Author + FAQ + References + SEO)
                            |  [Human Review & Publish Gate]
                            v
                    Next.js Frontend (RTL, Astryx, Server Components)
                      |-- Rich Content Renderer + TOC + Anchors
                      |-- Technical SEO (OG article, JSON-LD, Canonical, Sitemap, llms.txt, robots.ts)
                      `-- Lead CTA (/inquiry + Phone + privacy-conscious click event)
```

---

## 4. نیازمندی‌های تفصیلی

### الف) سند جامع استراتژی محتوا و SEO (`docs/seo-content-strategy.md`)

باید شامل موارد زیر باشد:
1. جایگاه‌یابی محتوایی ترنج و پرسونای مخاطبان B2B برای سه خط اصلی:
   - خدمات تزریق پلاستیک (اولویت اول جذب مشتری)
   - مواد اولیه پلیمری
   - محصولات ترنج و فروش عمده
2. نقشه موضوعی (Topic Clusters) و تطبیق با دسته‌بندی‌های فعلی Strapi.
3. روش تحقیق کلمات کلیدی فارسی و نگاشت کلمه کلیدی به صفحه (Keyword Map) برای جلوگیری از Keyword Cannibalization.
4. چارچوب تحلیل رقبا و ثبت شکاف محتوایی (هر ادعا یا داده رقیب با منبع).
5. تقویم محتوایی سه‌ماهه (شامل برنامه آزمایشی ماه اول با حدود ۸ مقاله باکیفیت) با ستون‌های: اولویت، خوشه، مخاطب، Search Intent، کلمه کلیدی اصلی، صفحه مقصد و CTA.
6. الگوی بریف مقاله، استاندارد ارجاع‌دهی، تصاویر، لینک‌سازی داخلی و کنترل نگارشی/نیم‌فاصله فارسی.
7. **Rubric کنترل کیفیت ۱۰۰ امتیازی** (معیار داخلی تحریریه با حداقل امتیاز ۸۰ برای ورود به تأیید انتشار):
   - دقت و تأیید فنی: ۲۵
   - پاسخ‌گویی به نیاز کاربر (Search Intent): ۲۰
   - اصالت و ارزش افزوده: ۲۰
   - ساختار و خوانایی: ۱۵
   - SEO و متادیتا: ۱۰
   - تصاویر و لینک‌سازی داخلی: ۱۰
8. راهنمای انتشار مقاله و گزارش‌گیری ماهانه KPI (GSC، کلیک، impression، CTR، صفحات فرود، ثبت استعلام، کلیک تماس/WhatsApp).

---

### ب) ارتقای مدل محتوای Strapi (`cms/src/api/`)

بازبینی و توسعه مدل `Article` با حفظ سازگاری داده‌های موجود و migration امن:
1. **Content Type مستقل `Author`:** نام، سمت/تخصص، بیوگرافی کوتاه و وضعیت بازبین فنی؛ اتصال به `Article` برای `author` و `technicalReviewer` (اختیاری).
2. **فیلدهای تحریریه و سئو روی `Article` (بدون ذخیره داده تکراری قابل محاسبه مثل زمان مطالعه):**
   - `contentType` / `expertiseLevel` (مثلاً راهنما، مقایسه فنی، عیب‌یابی)
   - `primaryKeyword` و `searchIntent` (داده تحریریه، غیرنمایشی در فرانت‌اند یا کنترل‌شده)
   - `references` (کامپوننت تکرارشونده یا لیست ساختاریافته منابع و مراجع معتبر)
   - `faq` (کامپوننت تکرارشونده `question` / `answer` — فقط زمانی که برای کاربر مفید و نمایش‌داده‌شده در صفحه است)
   - `reviewedAt` (تاریخ بازبینی واقعی در صورت تفاوت با `updatedAt`)
   - ارتباط با خدمات/محصولات مرتبط برای باکس CTA و لینک‌سازی داخلی.
3. نگاشت `updatedAt` و فیلدهای جدید در [strapi.ts](file:///c:/project/toranjplastic/frontend/src/lib/strapi.ts) بدون شکستن مقالات موجود فاقد این فیلدها.

---

### ج) رندر امن Rich Text و فهرست مطالب در Next.js

جایگزینی یا ارتقای `PreservedText` در [ContentPage.tsx](file:///c:/project/toranjplastic/frontend/src/components/content/ContentPage.tsx):
1. **پشتیبانی امن و قابل دسترس از ساختار مقاله:** تیترهای `H2` و `H3` (با حفظ سلسله‌مراتب `h1 > h2 > h3`)، پاراگراف، لیست‌های مرتب و نامرتب، جدول (responsive در عرض 360px)، لینک داخلی/خارجی امن (`rel` مناسب)، نقل‌قول/نکته و تصویر درون‌متنی با `alt` و ابعاد مشخص.
2. **امنیت:** جلوگیری کامل از تزریق HTML/XSS (عدم استفاده از `dangerouslySetInnerHTML` خام روی خروجی غیرپاک‌سازی‌شده؛ پارس ساختاریافته یا sanitization سخت‌گیرانه).
3. **فهرست مطالب (TOC):** استخراج خودکار تیترهای `H2`/`H3` همراه با anchor IDهای پایدار (سازگار با کاراکترهای فارسی/یونیکد) و ناوبری روان در موبایل و دسکتاپ.
4. **سازگاری با Astryx و RTL:** استفاده از کامپوننت‌ها و توکن‌های تاییدشده پروژه و تست در عرض‌های `360`, `390`, `768`, `1280`.

---

### د) سئوی فنی، AI Visibility و لیدسازی

1. **Open Graph و Metadata:**
   - پشتیبانی از `type: "article"` در [content-metadata.ts](file:///c:/project/toranjplastic/frontend/src/lib/content-metadata.ts) برای صفحات جزئیات مقاله (همراه با `publishedTime`، `modifiedTime`، `section` و `authors` در صورت وجود).
   - بررسی canonical صفحات فهرست و صفحه‌بندی (`?page=N`) در [articles/page.tsx](file:///c:/project/toranjplastic/frontend/src/app/(public)/(content)/articles/page.tsx) و [category/[slug]/page.tsx](file:///c:/project/toranjplastic/frontend/src/app/(public)/(content)/articles/category/[slug]/page.tsx).
2. **Structured Data (JSON-LD):**
   - تکمیل `Article` با `dateModified` (از `updatedAt`/`reviewedAt`) و `mainEntityOfPage` و `author` واقعی در صورت ثبت.
   - افزودن `BreadcrumbList` مطابق breadcrumb واقعی صفحات مقاله و دسته‌بندی.
   - افزودن `FAQPage` فقط در صورت وجود کامپوننت `faq` یا سؤالات متداول نمایش‌داده‌شده در صفحه.
   - افزودن JSON-LD سراسری `Organization` / `LocalBusiness` با اطلاعات تأییدشده ترنج پلاستیک.
3. **AI Visibility و Crawling:**
   - ایجاد `frontend/public/llms.txt` با معرفی ترنج پلاستیک، خدمات اصلی و لینک صفحات کلیدی/مقالات.
   - به‌روزرسانی [robots.ts](file:///c:/project/toranjplastic/frontend/src/app/robots.ts) برای مجازسازی صریح `GPTBot`، `OAI-SearchBot`، `PerplexityBot`، `Google-Extended` و `ClaudeBot` (با حفظ `disallow` مسیرهای خصوصی).
4. **تبدیل و تصویر شاخص (LCP):**
   - باکس فراخوان استعلام (`/inquiry` و تماس) در میانه و انتهای مقاله با ردیابی رویداد کلیک بدون PII.
   - اطمینان از `alt` معتبر تصویر شاخص و اولویت بارگذاری (`fetchPriority="high"` / `priority`) برای LCP.

---

### هـ) ایمن‌سازی Strapi MCP (`tools/strapi-mcp/`)

تغییرات الزامی در [tools/strapi-mcp/src/index.ts](file:///c:/project/toranjplastic/tools/strapi-mcp/src/index.ts):
1. **پیش‌فرض `draft`:** در `strapi_create_article` وضعیت پیش‌فرض همیشه `"draft"` باشد؛ ایجنت نتواند مقاله را به‌طور پیش‌فرض منتشر کند.
2. **تفکیک ابزارهای پیش‌نویس و انتشار:**
   - ابزارهای `strapi_create_article_draft` / `strapi_update_article_draft` (یا `strapi_create_article` محدود به draft) برای ثبت و ویرایش پیش‌نویس.
   - انتشار نهایی فقط با ابزار جداگانه و با شرط تأیید صریح انسانی (و/یا غیرفعال در حالت پیش‌فرض بدون flag تأیید).
3. **محافظت از حذف:** حذف مقاله (`strapi_delete_article`) در workflow عادی ایجنت مجاز نباشد یا نیازمند تأیید صریح و صفت محافظتی مشخص باشد.
4. **اعتبارسنجی ورودی‌ها:** بررسی فیلدهای الزامی، فرمت و یکتایی `slug`، وجود `categoryDocumentId` معتبر، طول عنوان/متا و ساختار SEO پیش از ارسال.
5. **URL محیطی معتبر:** جایگزینی `http://localhost:3000` با متغیر محیطی معتبر (`SITE_URL` / `NEXT_PUBLIC_SITE_URL`) در `url` و `liveUrl`.
6. **جستجوی جامع‌تر:** ارتقای `strapi_search_articles` برای جستجو روی `title` و `summary` (و در صورت امکان تگ‌ها/کلمه کلیدی) جهت جلوگیری از محتوای تکراری.
7. **تست‌های خودکار:** افزودن اسکریپت `test` و تست‌های واحد/قرارداد در `tools/strapi-mcp` برای پوشش draft پیش‌فرض، اعتبارسنجی، URL محیطی، جستجو و خطاهای Strapi.

---

## 5. نقش‌ها، مجوزها و امنیت

| نقش / عامل | ایجاد و ویرایش Draft | انتشار / حذف نهایی | مشاهده محتوای Published |
|---|---|---|---|
| ایجنت AI (از طریق MCP) | بله (فقط `draft`) | خیر (نیازمند تأیید صریح انسانی) | بله |
| `ADMIN` / `OPERATOR` (در Strapi) | بله | بله | بله |
| کاربر عمومی / ربات جستجو | خیر | خیر | فقط `published` |

- توکن `STRAPI_API_TOKEN` در کد، Git یا لاگ ذخیره نمی‌شود.
- هیچ محتوای `draft` نباید از طریق API عمومی Next.js، sitemap یا JSON-LD افشا شود.

---

## 6. پلن اجرایی مرحله‌به‌مرحله (OpenSpec & PR Roadmap)

مطابق `AGENTS.md`، هر فاز فنی با `openspec new change <name>` شروع شده و به صورت PR کوچک و قابل بازبینی اجرا می‌شود:

### فاز ۱: ایمن‌سازی Strapi MCP (`harden-strapi-mcp-workflow`)
- تغییر پیش‌فرض `strapi_create_article` به `draft` و تفکیک/محدودسازی انتشار و حذف.
- جایگزینی `localhost:3000` با `SITE_URL` محیطی، ارتقای جستجو و اعتبارسنجی ورودی.
- افزودن تست‌های MCP و به‌روزرسانی `.env.example` و `tools/strapi-mcp/README.md`.

### فاز ۲: سئوی فنی، AI Visibility و لیدسازی مقالات (`enhance-article-seo-and-lead-cta`)
- پوشش کامل موارد فنی مشترک **ایشو `#6` و `#7`**:
  - اصلاح `openGraph.type: "article"` در `content-metadata.ts` و بررسی canonical صفحه‌بندی.
  - افزودن `updatedAt` به `StrapiArticle` و تکمیل JSON-LD (`Article` + `dateModified` + `mainEntityOfPage`, `BreadcrumbList`, `Organization`/`LocalBusiness` و `FAQPage` در صورت وجود FAQ).
  - ایجاد `frontend/public/llms.txt` و مجازسازی ربات‌های AI در `robots.ts`.
  - افزودن باکس CTA استعلام در میانه و انتهای مقاله با رویداد کلیک privacy-conscious و بررسی LCP/alt تصویر شاخص.
  - به‌روزرسانی و اجرای تست‌های `article-pages.test.tsx`.

### فاز ۳: مدل Strapi و رندر امن Rich Text + TOC (`upgrade-article-rich-content-and-schema`)
- بررسی نمونه payload واقعی Strapi (Markdown vs Blocks) پیش از طراحی نهایی پارسر.
- توسعه امن schema (`Author`، منابع، `faq`، سطح تخصصی، `Search Intent`، خدمات/محصولات مرتبط) همراه با migration و سازگاری با مقالات قبلی.
- ارتقای `PreservedText` به رندر ساختاریافته امن + TOC با anchorهای پایدار و تست در عرض‌های `360`, `390`, `768`, `1280`.

### فاز ۴: سند استراتژی و پایلوت محتوایی (`docs/seo-content-strategy.md`)
- تدوین سند کامل استراتژی، Topic Clusters، Keyword Map، تقویم سه‌ماهه و Rubric 100 امتیازی.
- اجرای پایلوت End-to-End روی ۱ مقاله (از بریف تا Draft در Strapi، بازبینی فنی با Rubric، انتشار انسانی، بررسی Rich Results Test) و سپس ورود به برنامه ماه اول (~۸ مقاله).

---

## 7. معیارهای پذیرش کلان (Acceptance Criteria)

- [ ] `tools/strapi-mcp` به‌صورت پیش‌فرض فقط `draft` می‌سازد، URL محیطی معتبر برمی‌گرداند و تست‌های خودکار سبز دارد.
- [ ] متادیتای `og:type=article`، canonical، sitemap و اسکیماهای JSON-LD (`Article`, `BreadcrumbList`, `Organization`/`LocalBusiness`, `FAQPage` در صورت وجود FAQ) معتبر و تست‌شده‌اند.
- [ ] `llms.txt` و `robots.ts` تنظیم و باکس CTA استعلام در مقالات فعال است.
- [ ] رندر Rich Text و TOC در فرانت‌اند امن (بدون XSS)، RTL و در عرض‌های 360، 390، 768 و 1280 بدون شکستگی است.
- [ ] مدل `Article` و `Author` با داده‌های موجود سازگارند و بدون خطا migration می‌شوند.
- [ ] سند `docs/seo-content-strategy.md` تکمیل و یک مقاله پایلوت End-to-End اعتبارسنجی شده است.

---

## 8. تصمیم‌های تأییدشده برای فازهای ۲ و ۳ (Approved Decisions)

1. **فرمت `Article Body`:** از **Strapi Blocks (JSON)** استفاده شود. رندر امن و تولید خودکار TOC متناسب با این فرمت پیاده‌سازی شود و پیش از تغییر Schema در فاز ۳، سازگاری با ۱۰ مقاله آماده بررسی گردد.
2. **Organization Schema:** اطلاعات `Organization` به‌صورت سراسری در Root Layout قرار گیرد. از `@type: "Organization"` استفاده شود؛ `LocalBusiness` فقط در صورت معتبر بودن اطلاعات و انطباق کامل با Schema.org اضافه گردد. ایمیل `info@toranjplastic.com` و شماره‌های موجود تطبیق داده شوند و `sameAs` فعلاً خالی بماند (بدون حدس‌زدن لینک شبکه‌های اجتماعی).
3. **Analytics:** از **Umami** استفاده شود. رویدادهای کلیک CTA، تماس و WhatsApp به‌صورت privacy-conscious و بدون ذخیره هیچ PII پیاده‌سازی شوند و در صورت غیرفعال بودن Analytics بدون خطا کار کنند.
4. **Canonical صفحه‌بندی:** صفحات Pagination دارای **self-canonical** باشند (حفظ پارامتر `page` در URL canonical) و URLهای نامعتبر یا خارج از محدوده به‌درستی مدیریت شوند.
5. **Author:** در فاز اول از هویت سازمانی «تیم فنی ترنج پلاستیک» استفاده شود و مدل `Author` طوری طراحی شود که در آینده امکان افزودن نویسندگان و بازبین‌های فنی واقعی وجود داشته باشد.
