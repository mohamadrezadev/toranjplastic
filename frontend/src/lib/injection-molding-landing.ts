export interface InjectionLandingFaq {
  question: string;
  answer: string;
}

/**
 * Verified contract injection molding capabilities sourced from approved
 * Toranj Plastic documentation. Never add unverified pricing, stock, lead time,
 * capacity, or mold-making claims here.
 */
export const INJECTION_CAPABILITIES: readonly string[] = [
  "محل کارخانه: کهریزک (جنوب تهران) با امکان پذیرش سفارش‌های صنعتی و کارمزدی.",
  "ظرفیت دستگاه‌ها: تزریق پلاستیک با دستگاه‌های ۸۰ تا ۴۵۰ تن.",
  "بازه وزن قطعه: تولید قطعات پلاستیکی تزریقی از ۵ تا ۱۵۰۰ گرم.",
  "مدل همکاری: تزریق اجرتی و کارمزدی با قالب مشتری؛ مواد اولیه می‌تواند توسط مشتری ارسال یا توسط ترنج تأمین شود.",
  "عدم ساخت قالب: در این مرحله خدمات طراحی یا ساخت قالب ارائه نمی‌شود و تولید با قالب آماده مشتری انجام می‌شود.",
  "استعلام و پیش‌فاکتور: هزینه هر سفارش پس از بررسی جنس مواد، وزن قطعه، سیکل تولید و تیراژ به‌صورت رسمی اعلام می‌شود.",
];

export interface InjectionLandingKpi {
  value: string;
  label: string;
  detail: string;
}

export const INJECTION_CAPABILITY_KPIS: readonly InjectionLandingKpi[] = [
  {
    value: "۸۰ تا ۴۵۰ تن",
    label: "بازه دستگاه‌های تزریق",
    detail: "پوشش قطعات کوچک تا نیمه‌سنگین صنعتی",
  },
  {
    value: "۵ تا ۱۵۰۰ گرم",
    label: "محدوده وزن قطعه",
    detail: "بررسی و تنظیم سیکل متناسب با قالب",
  },
  {
    value: "قالب مشتری",
    label: "تولید اجرتی و کارمزدی",
    detail: "با مواد ارسالی مشتری یا تأمین مواد توسط ترنج",
  },
  {
    value: "کهریزک، تهران",
    label: "محل کارخانه",
    detail: "دسترسی سریع صنعتی در جنوب تهران",
  },
];

export const INJECTION_CAPABILITY_NOTE =
  "در این مرحله خدمات طراحی یا ساخت قالب ارائه نمی‌شود و تولید با قالب آماده مشتری انجام می‌گیرد؛ هزینه هر سفارش پس از بررسی جنس مواد، وزن قطعه، سیکل تولید و تیراژ با پیش‌فاکتور رسمی اعلام می‌شود.";

export interface InjectionGuideLink {
  label: string;
  href: string;
}

export const INJECTION_PRICING_GUIDES: readonly InjectionGuideLink[] = [
  {
    label: "عوامل محاسبه اجرت هر ضرب تزریق پلاستیک",
    href: "/articles/injection-molding-per-shot-cost-factors",
  },
  {
    label: "مقایسه روش‌های ضربی، ساعتی و وزنی در اجرت تزریق",
    href: "/articles/injection-molding-per-shot-pricing-models",
  },
  {
    label: "عوامل قیمت تمام‌شده قطعه تزریقی",
    href: "/articles/injection-molding-cost-factors",
  },
  {
    label: "محاسبه وزن قطعه و تعداد تولید در هر کیلو مواد",
    href: "/articles/plastic-part-weight-and-shots-per-kg-guide",
  },
  {
    label: "محاسبه زمان سیکل و ظرفیت تولید روزانه",
    href: "/articles/injection-molding-cycle-time-daily-output-guide",
  },
];

export const INJECTION_HUB_FAQ: readonly InjectionLandingFaq[] = [
  {
    question: "تزریق پلاستیک اجرتی و کارمزدی در ترنج پلاستیک چگونه انجام می‌شود؟",
    answer: "شما قالب آماده خود را به کارخانه ترنج پلاستیک در کهریزک تحویل می‌دهید و تولید قطعات با دستگاه‌های ۸۰ تا ۴۵۰ تن انجام می‌شود. مواد اولیه می‌تواند توسط شما تأمین شود یا از طریق بخش تأمین مواد اولیه ترنج سفارش داده شود.",
  },
  {
    question: "حداقل و حداکثر وزن قطعه و تناژ دستگاه‌ها چقدر است؟",
    answer: "مجموعه دستگاه‌های تزریق ترنج پلاستیک در بازه ۸۰ تا ۴۵۰ تن فعال هستند و امکان تولید قطعات با وزن تقریبی ۵ تا ۱۵۰۰ گرم وجود دارد. امکان‌پذیری نهایی هر قطعه بر اساس ابعاد و مشخصات قالب بررسی می‌شود.",
  },
  {
    question: "آیا ترنج پلاستیک خدمات طراحی یا ساخت قالب هم انجام می‌دهد؟",
    answer: "خیر. در حال حاضر ترنج پلاستیک خدمات ساخت قالب ارائه نمی‌دهد و تولید قطعات به‌صورت کارمزدی با قالب مشتری انجام می‌شود.",
  },
  {
    question: "اجرت و هزینه خدمات تزریق پلاستیک چگونه محاسبه می‌شود؟",
    answer: "قیمت ثابتی برای همه قطعات وجود ندارد؛ هزینه هر سفارش بر اساس جنس مواد، وزن قطعه، زمان سیکل، تعداد کویته قالب، تیراژ و نیاز به تأمین مواد اولیه پس از بررسی فنی و با پیش‌فاکتور رسمی اعلام می‌شود.",
  },
  {
    question: "برای ثبت استعلام تزریق با قالب مشتری چه اطلاعاتی لازم است؟",
    answer: "ارسال نوع پلیمر مورد نیاز، وزن تقریبی قطعه، تیراژ درخواستی، ابعاد یا عکس قالب و مشخصات رنگ کمک می‌کند تیم فنی سریع‌تر درخواست شما را بررسی و نتیجه را اعلام کند.",
  },
];
