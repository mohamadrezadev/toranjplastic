import type { StrapiRelatedLink } from "./strapi";

interface ArticleLinkContext {
  slug: string;
  categorySlug?: string | null;
}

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
};

const DEFAULT_MATERIAL_LINKS: StrapiRelatedLink[] = [
  { label: "همه مواد اولیه پلیمری (۵ خانواده)", path: "/materials", kind: "material" },
  { label: "پلی‌آمید (PA)", path: "/materials/family/polyamide", kind: "material" },
  { label: "پلی‌استال (POM)", path: "/materials/family/polyacetal", kind: "material" },
  { label: "پلی‌کربنات (PC)", path: "/materials/family/polycarbonate", kind: "material" },
  { label: "ای‌بی‌اس (ABS)", path: "/materials/family/acrylonitrile-butadiene-styrene", kind: "material" },
  { label: "پلی‌پروپیلن (PP)", path: "/materials/family/polypropylene", kind: "material" },
];

export function getRelatedMaterialsForArticle(context: ArticleLinkContext): StrapiRelatedLink[] {
  return BY_SLUG[context.slug] ?? DEFAULT_MATERIAL_LINKS;
}
