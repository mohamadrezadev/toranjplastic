# Design: CTR Metadata & Injection Pricing Internal Cluster

## Changes
1. `frontend/src/app/(public)/(content)/products/page.tsx`: Update `description` to mention `کاتالوگ PDF قابل دانلود` + `فروش عمده مستقیم از کارخانه` + `پیش‌فاکتور رسمی`.
2. `frontend/src/app/(public)/(content)/materials/[slug]/page.tsx`: Enrich `fallbackSummary` passed to `publicContentMetadata` with `تأمین گرانول، مشخصات فنی، مقاومت حرارتی و مکانیکی و ثبت استعلام عمده با پیش‌فاکتور رسمی در ترنج پلاستیک` when `item.metaDescription` is absent.
3. `frontend/src/lib/injection-molding-landing.ts` & `frontend/src/app/(public)/(content)/injection-molding/page.tsx`: Update `description` to reference `اجرت هر ضرب` and `تزریق پلاستیک اجرتی`, and add `/articles/plastic-part-weight-and-shots-per-kg-guide` + `/articles/injection-molding-cycle-time-daily-output-guide` to `INJECTION_PRICING_GUIDES`.
