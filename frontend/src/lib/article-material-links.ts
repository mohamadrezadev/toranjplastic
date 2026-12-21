import type { StrapiRelatedLink } from "./strapi";

interface ArticleLinkContext {
  slug: string;
  categorySlug?: string | null;
}

const PER_SHOT_PRICING_LINKS: StrapiRelatedLink[] = [
  { label: "خدمات تزریق پلاستیک کارمزدی (۸۰ تا ۴۵۰ تن)", path: "/injection-molding", kind: "service" },
  { label: "ثبت استعلام خدمات تزریق پلاستیک", path: "/inquiry/injection", kind: "service" },
  { label: "همه مواد اولیه پلیمری (۵ خانواده)", path: "/materials", kind: "material" },
  { label: "استعلام تأمین مواد اولیه", path: "/inquiry/material", kind: "material" },
];

const MOLD_TRIAL_HANDOVER_LINKS: StrapiRelatedLink[] = [
  { label: "خدمات تزریق پلاستیک کارمزدی (قالب مشتری)", path: "/injection-molding", kind: "service" },
  { label: "ثبت استعلام تست و تولید با قالب مشتری", path: "/inquiry/injection", kind: "service" },
  { label: "قوانین و ضوابط تحویل و نگهداری قالب", path: "/terms", kind: "service" },
  { label: "تماس با کارخانه کهریزک", path: "/contact", kind: "service" },
];

const HEAVY_INJECTION_LINKS: StrapiRelatedLink[] = [
  { label: "خدمات تزریق پلاستیک کارمزدی (۸۰ تا ۴۵۰ تن)", path: "/injection-molding", kind: "service" },
  { label: "ثبت استعلام قطعات سنگین با قالب مشتری", path: "/inquiry/injection", kind: "service" },
  { label: "خانواده پلی‌پروپیلن (PP)", path: "/materials/family/polypropylene", kind: "material" },
  { label: "پلی‌پروپیلن پرشده با تالک (PP Talc)", path: "/materials/polypropylene-pp-talc", kind: "material" },
  { label: "خانواده پلی‌آمید (PA)", path: "/materials/family/polyamide", kind: "material" },
];

const KAHRIZAK_LOGISTICS_LINKS: StrapiRelatedLink[] = [
  { label: "خدمات تزریق پلاستیک کارمزدی در کهریزک", path: "/injection-molding", kind: "service" },
  { label: "ثبت آنلاین استعلام تزریق پلاستیک", path: "/inquiry/injection", kind: "service" },
  { label: "اطلاعات تماس، نشانی و ساعات کاری کارخانه", path: "/contact", kind: "service" },
  { label: "محرمانگی نقشه‌ها و طرح‌های صنعتی", path: "/privacy", kind: "service" },
];

const WHOLESALE_KITCHENWARE_LINKS: StrapiRelatedLink[] = [
  { label: "فروش عمده محصولات پلاستیکی مستقیم از کارخانه", path: "/products", kind: "product" },
  { label: "مایع‌ریز همه‌کاره ترنج", path: "/products/all-purpose-liquid-dispenser", kind: "product" },
  { label: "نمک‌پاش و ادویه‌پاش ترنج", path: "/products/spice-dispenser", kind: "product" },
  { label: "نظم‌دهنده یخچال ترنج", path: "/products/refrigerator-organizer", kind: "product" },
  { label: "ثبت استعلام خرید عمده محصول", path: "/inquiry/product", kind: "product" },
];

const BY_SLUG: Record<string, StrapiRelatedLink[]> = {
  "pp-vs-pe-injection-molding": [
    { label: "خانواده پلی‌پروپیلن (PP)", path: "/materials/family/polypropylene", kind: "material" },
    { label: "پلی‌پروپیلن همه‌منظوره (PP General Purpose)", path: "/materials/polypropylene-pp-general-purpose", kind: "material" },
    { label: "پلی‌پروپیلن تقویت‌شده با الیاف شیشه (PP GF30)", path: "/materials/polypropylene-pp-gf30", kind: "material" },
    { label: "پلی‌پروپیلن پرشده با تالک (PP Talc)", path: "/materials/polypropylene-pp-talc", kind: "material" },
  ],
  "polymer-grade-mfi-guide": [
    { label: "همه مواد اولیه پلیمری (۵ خانواده)", path: "/materials", kind: "material" },
    { label: "خانواده پلی‌آمید (PA)", path: "/materials/family/polyamide", kind: "material" },
    { label: "خانواده پلی‌استال (POM)", path: "/materials/family/polyacetal", kind: "material" },
    { label: "خانواده ای‌بی‌اس (ABS)", path: "/materials/family/acrylonitrile-butadiene-styrene", kind: "material" },
    { label: "خانواده پلی‌پروپیلن (PP)", path: "/materials/family/polypropylene", kind: "material" },
  ],
  "food-grade-plastic-kitchenware": [
    { label: "خانواده پلی‌پروپیلن (PP)", path: "/materials/family/polypropylene", kind: "material" },
    { label: "پلی‌پروپیلن همه‌منظوره (PP General Purpose)", path: "/materials/polypropylene-pp-general-purpose", kind: "material" },
    { label: "گرانول ای‌بی‌اس (ABS)", path: "/materials/abs", kind: "material" },
    { label: "پلی‌کربنات (PC)", path: "/materials/polycarbonate-pc", kind: "material" },
  ],
  "common-injection-molding-defects": [
    { label: "خانواده پلی‌پروپیلن (PP)", path: "/materials/family/polypropylene", kind: "material" },
    { label: "پلی‌پروپیلن پرشده با تالک (کاهش تاب‌برداشتن)", path: "/materials/polypropylene-pp-talc", kind: "material" },
    { label: "خانواده پلی‌آمید (PA)", path: "/materials/family/polyamide", kind: "material" },
    { label: "خانواده پلی‌استال (POM)", path: "/materials/family/polyacetal", kind: "material" },
  ],
  "plastic-part-design-for-injection": [
    { label: "خانواده پلی‌آمید (PA) — قطعات مهندسی", path: "/materials/family/polyamide", kind: "material" },
    { label: "پلی‌آمید PA6 GF30", path: "/materials/polyamide-pa6-gf30", kind: "material" },
    { label: "پلی‌استال هموپلیمر (POM-H)", path: "/materials/polyacetal-pom-h", kind: "material" },
    { label: "پلی‌کربنات (PC)", path: "/materials/polycarbonate-pc", kind: "material" },
  ],
  "injection-machine-tonnage-selection": [
    { label: "همه مواد اولیه پلیمری (۵ خانواده)", path: "/materials", kind: "material" },
    { label: "پلی‌پروپیلن (PP)", path: "/materials/family/polypropylene", kind: "material" },
    { label: "ای‌بی‌اس (ABS)", path: "/materials/family/acrylonitrile-butadiene-styrene", kind: "material" },
    { label: "ثبت استعلام مواد اولیه", path: "/inquiry/material", kind: "material" },
  ],
  "contract-plastic-injection-molding-guide": [
    { label: "همه مواد اولیه پلیمری (۵ خانواده)", path: "/materials", kind: "material" },
    { label: "پلی‌پروپیلن (PP)", path: "/materials/family/polypropylene", kind: "material" },
    { label: "پلی‌آمید (PA)", path: "/materials/family/polyamide", kind: "material" },
    { label: "ثبت استعلام خدمات تزریق", path: "/inquiry/injection", kind: "service" },
  ],
  "injection-mold-maintenance": [
    { label: "پلی‌آمید تقویت‌شده با الیاف شیشه (PA6 GF30)", path: "/materials/polyamide-pa6-gf30", kind: "material" },
    { label: "پلی‌پروپیلن تقویت‌شده با الیاف شیشه (PP GF30)", path: "/materials/polypropylene-pp-gf30", kind: "material" },
    { label: "خانواده پلی‌استال (POM)", path: "/materials/family/polyacetal", kind: "material" },
  ],
  "injection-part-inquiry-checklist": [
    { label: "همه مواد اولیه پلیمری (۵ خانواده)", path: "/materials", kind: "material" },
    { label: "ثبت استعلام خدمات تزریق", path: "/inquiry/injection", kind: "service" },
    { label: "ثبت استعلام مواد اولیه", path: "/inquiry/material", kind: "material" },
  ],
  "injection-molding-cost-factors": [
    { label: "همه مواد اولیه پلیمری (۵ خانواده)", path: "/materials", kind: "material" },
    { label: "پلی‌پروپیلن (PP)", path: "/materials/family/polypropylene", kind: "material" },
    { label: "ای‌بی‌اس (ABS)", path: "/materials/family/acrylonitrile-butadiene-styrene", kind: "material" },
    { label: "پلی‌کربنات (PC)", path: "/materials/family/polycarbonate", kind: "material" },
  ],
  "pa6-vs-pa66-glass-filled-polyamide": [
    { label: "پلی‌آمیدها (PA)", path: "/materials/family/polyamide", kind: "material" },
    { label: "پلی‌آمید ۶ (PA6)", path: "/materials/polyamide-pa6", kind: "material" },
    { label: "پلی‌آمید ۶۶ (PA66)", path: "/materials/polyamide-pa66", kind: "material" },
    { label: "پلی‌آمید ۶ الیاف‌دار (PA6-GF30)", path: "/materials/polyamide-pa6-gf30", kind: "material" },
    { label: "پلی‌آمید ۶۶ الیاف‌دار (PA66-GF30)", path: "/materials/polyamide-pa66-gf30", kind: "material" },
    { label: "استعلام تامین مواد اولیه", path: "/inquiry/material", kind: "material" },
  ],
  "pom-homopolymer-vs-copolymer": [
    { label: "پلی‌استال (POM)", path: "/materials/family/polyacetal", kind: "material" },
    { label: "پلی‌استال هموپلیمر (POM-H)", path: "/materials/polyacetal-pom-h", kind: "material" },
    { label: "پلی‌استال کوپلیمر (POM-C)", path: "/materials/polyacetal-pom-c", kind: "material" },
    { label: "همه مواد اولیه پلیمری", path: "/materials", kind: "material" },
    { label: "استعلام تامین مواد اولیه", path: "/inquiry/material", kind: "material" },
  ],
  "pc-vs-abs-industrial-automotive-parts": [
    { label: "پلی‌کربنات (PC)", path: "/materials/family/polycarbonate", kind: "material" },
    { label: "گرید پلی‌کربنات صنعتی", path: "/materials/polycarbonate-pc", kind: "material" },
    { label: "ای‌بی‌اس (ABS)", path: "/materials/family/acrylonitrile-butadiene-styrene", kind: "material" },
    { label: "گرید ABS صنعتی", path: "/materials/abs", kind: "material" },
    { label: "خدمات تزریق پلاستیک", path: "/injection-molding", kind: "service" },
  ],
  "virgin-vs-recycled-polymer-materials": [
    { label: "همه مواد اولیه پلیمری (۵ خانواده)", path: "/materials", kind: "material" },
    { label: "پلی‌پروپیلن عمومی (PP)", path: "/materials/polypropylene-pp-general-purpose", kind: "material" },
    { label: "ای‌بی‌اس (ABS)", path: "/materials/abs", kind: "material" },
    { label: "محصولات تزریقی", path: "/products", kind: "product" },
    { label: "استعلام تامین مواد اولیه", path: "/inquiry/material", kind: "material" },
  ],
  "injection-molding-process-parameters": [
    { label: "خدمات تزریق پلاستیک", path: "/injection-molding", kind: "service" },
    { label: "استعلام تزریق کارمزدی", path: "/inquiry/injection", kind: "service" },
    { label: "همه مواد اولیه پلیمری (۵ خانواده)", path: "/materials", kind: "material" },
    { label: "پلی‌پروپیلن (PP)", path: "/materials/family/polypropylene", kind: "material" },
    { label: "پلی‌آمید (PA)", path: "/materials/family/polyamide", kind: "material" },
  ],
  "masterbatch-pigment-selection": [
    { label: "خدمات تزریق پلاستیک", path: "/injection-molding", kind: "service" },
    { label: "پلی‌پروپیلن عمومی (PP)", path: "/materials/polypropylene-pp-general-purpose", kind: "material" },
    { label: "پلی‌کربنات (PC)", path: "/materials/polycarbonate-pc", kind: "material" },
    { label: "ای‌بی‌اس (ABS)", path: "/materials/abs", kind: "material" },
    { label: "استعلام تزریق کارمزدی", path: "/inquiry/injection", kind: "service" },
  ],
  "pp-types-homopolymer-gf30-talc-guide": [
    { label: "خانواده پلی‌پروپیلن (PP)", path: "/materials/family/polypropylene", kind: "material" },
    { label: "پلی‌پروپیلن همه‌منظوره (PP General Purpose)", path: "/materials/polypropylene-pp-general-purpose", kind: "material" },
    { label: "پلی‌پروپیلن الیاف شیشه (PP GF30)", path: "/materials/polypropylene-pp-gf30", kind: "material" },
    { label: "پلی‌پروپیلن پرشده با تالک (PP Talc)", path: "/materials/polypropylene-pp-talc", kind: "material" },
    { label: "استعلام تأمین مواد اولیه", path: "/inquiry/material", kind: "material" },
  ],
  "polymer-granule-buying-guide-virgin-recycled-compound": [
    { label: "همه مواد اولیه پلیمری (۵ خانواده)", path: "/materials", kind: "material" },
    { label: "پلی‌پروپیلن عمومی (PP)", path: "/materials/polypropylene-pp-general-purpose", kind: "material" },
    { label: "پلی‌پروپیلن پرشده با تالک (PP Talc)", path: "/materials/polypropylene-pp-talc", kind: "material" },
    { label: "گرانول ای‌بی‌اس (ABS)", path: "/materials/abs", kind: "material" },
    { label: "استعلام تأمین مواد اولیه", path: "/inquiry/material", kind: "material" },
  ],
  "polymer-drying-moisture-control-injection-molding": [
    { label: "خانواده پلی‌آمید (PA)", path: "/materials/family/polyamide", kind: "material" },
    { label: "پلی‌آمید ۶ (PA6)", path: "/materials/polyamide-pa6", kind: "material" },
    { label: "پلی‌آمید ۶۶ (PA66)", path: "/materials/polyamide-pa66", kind: "material" },
    { label: "پلی‌کربنات (PC)", path: "/materials/polycarbonate-pc", kind: "material" },
    { label: "گرانول ای‌بی‌اس (ABS)", path: "/materials/abs", kind: "material" },
    { label: "پلی‌استال کوپلیمر (POM-C)", path: "/materials/polyacetal-pom-c", kind: "material" },
    { label: "استعلام تأمین مواد اولیه", path: "/inquiry/material", kind: "material" },
  ],
  "polymer-shrinkage-injection-molding-guide": [
    { label: "همه مواد اولیه پلیمری (۵ خانواده)", path: "/materials", kind: "material" },
    { label: "خانواده پلی‌پروپیلن (PP)", path: "/materials/family/polypropylene", kind: "material" },
    { label: "پلی‌پروپیلن پرشده با تالک (PP Talc)", path: "/materials/polypropylene-pp-talc", kind: "material" },
    { label: "خانواده پلی‌استال (POM)", path: "/materials/family/polyacetal", kind: "material" },
    { label: "خانواده پلی‌آمید (PA)", path: "/materials/family/polyamide", kind: "material" },
    { label: "گرانول ای‌بی‌اس (ABS)", path: "/materials/abs", kind: "material" },
  ],
  "heat-impact-resistant-engineering-plastics-metal-replacement": [
    { label: "پلی‌آمید ۶۶ الیاف‌دار (PA66-GF30)", path: "/materials/polyamide-pa66-gf30", kind: "material" },
    { label: "پلی‌آمید ۶ الیاف‌دار (PA6-GF30)", path: "/materials/polyamide-pa6-gf30", kind: "material" },
    { label: "پلی‌پروپیلن الیاف شیشه (PP GF30)", path: "/materials/polypropylene-pp-gf30", kind: "material" },
    { label: "پلی‌کربنات (PC)", path: "/materials/polycarbonate-pc", kind: "material" },
    { label: "پلی‌استال هموپلیمر (POM-H)", path: "/materials/polyacetal-pom-h", kind: "material" },
    { label: "استعلام تأمین مواد اولیه", path: "/inquiry/material", kind: "material" },
  ],
  "injection-molding-per-shot-rate-calculation": PER_SHOT_PRICING_LINKS,
  "injection-molding-per-shot-pricing-models": PER_SHOT_PRICING_LINKS,
  "injection-mold-trial-and-customer-handover-guide": MOLD_TRIAL_HANDOVER_LINKS,
  "injection-mold-testing-and-customer-delivery-guide": MOLD_TRIAL_HANDOVER_LINKS,
  "heavy-plastic-injection-molding-300-to-450-ton": HEAVY_INJECTION_LINKS,
  "heavy-plastic-injection-molding-300-450-ton": HEAVY_INJECTION_LINKS,
  "south-tehran-kahrizak-contract-injection-logistics": KAHRIZAK_LOGISTICS_LINKS,
  "contract-injection-molding-kahrizak-south-tehran": KAHRIZAK_LOGISTICS_LINKS,
  "wholesale-plastic-kitchenware-factory-buying-guide": WHOLESALE_KITCHENWARE_LINKS,
  "wholesale-plastic-kitchenware-factory-guide": WHOLESALE_KITCHENWARE_LINKS,
};

const DEFAULT_MATERIAL_LINKS: StrapiRelatedLink[] = [
  { label: "همه مواد اولیه پلیمری (۵ خانواده)", path: "/materials", kind: "material" },
  { label: "پلی‌آمید (PA)", path: "/materials/family/polyamide", kind: "material" },
  { label: "پلی‌استال (POM)", path: "/materials/family/polyacetal", kind: "material" },
  { label: "پلی‌کربنات (PC)", path: "/materials/family/polycarbonate", kind: "material" },
  { label: "ای‌بی‌اس (ABS)", path: "/materials/family/acrylonitrile-butadiene-styrene", kind: "material" },
  { label: "پلی‌پروپیلن (PP)", path: "/materials/family/polypropylene", kind: "material" },
];

export function listMappedArticleSlugs(): string[] {
  return Object.keys(BY_SLUG);
}

export function getRelatedMaterialsForArticle(context: ArticleLinkContext): StrapiRelatedLink[] {
  return BY_SLUG[context.slug] ?? DEFAULT_MATERIAL_LINKS;
}
