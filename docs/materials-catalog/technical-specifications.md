# قالب مشخصات فنی (تأییدنشده — منتشر نشود)

همه مقادیر `null` و وضعیت همه ردیف‌ها `PENDING` است. هیچ عدد معمول صنعتی به‌عنوان مشخصات ترنج درج نشده است.

## سیاست
- ویژگی‌های عمومی خانواده پلیمر فقط به‌صورت کیفی در توضیحات آمده و با عبارت «به‌طور معمول/در حالت کلی» از مشخصات گرید جدا شده است.
- فیلد `specifications` در API فقط `{label, value}` دارد و در صفحه عمومی کامل نمایش داده می‌شود؛ بنابراین تا تأیید دیتاشیت خالی (`[]`) می‌ماند.
- پس از دریافت دیتاشیت تأمین‌کننده یا نتایج آزمایشگاه: فقط ردیف‌های VERIFIED به‌صورت `{label: "نام پارامتر (واحد)", value: "مقدار + روش آزمون"}` وارد شوند.
- برای هر سفارش، گرید و نوع ماده جداگانه تأیید می‌شود؛ اگر چند گرید وجود دارد، برای هر گرید یک رکورد یا دیتاشیت جدا لازم است.

## پلی‌آمید PA6 (`polyamide-pa6`)

| پارامتر | واحد | مقدار | وضعیت | استاندارد آزمون | نوع |
|---|---|---|---|---|---|
| شاخص جریان مذاب (MFR) | g/10min | null | PENDING | ISO 1133-1 / ASTM D1238 | grade-specific |
| چگالی (Density) | g/cm³ | null | PENDING | ISO 1183-1 / ASTM D792 | grade-specific |
| استحکام کششی (Tensile Strength) | MPa | null | PENDING | ISO 527-1/-2 / ASTM D638 | grade-specific |
| مدول خمشی (Flexural Modulus) | MPa | null | PENDING | ISO 178 / ASTM D790 | grade-specific |
| استحکام خمشی (Flexural Strength) | MPa | null | PENDING | ISO 178 / ASTM D790 | grade-specific |
| مقاومت ضربه شارپی با شکاف (Notched Charpy Impact) | kJ/m² | null | PENDING | ISO 179-1 | grade-specific |
| دمای تغییر شکل حرارتی (HDT) | °C | null | PENDING | ISO 75-1/-2 / ASTM D648 | grade-specific |
| دمای ذوب (Melting Temperature, DSC) | °C | null | PENDING | ISO 11357-3 | grade-specific |
| دمای پیشنهادی مذاب در تزریق (Recommended Melt Temperature) | °C | null | PENDING | Supplier recommendation (no standard) | grade-specific |
| شرایط خشک‌کردن (Drying Conditions) | °C / h | null | PENDING | Supplier recommendation (no standard) | grade-specific |
| جذب رطوبت (Moisture Absorption) | % | null | PENDING | ISO 62 / ISO 15512 | grade-specific |

**آزمون‌ها و اطلاعات لازم برای تکمیل دیتاشیت:**

- اندازه‌گیری شاخص جریان مذاب و چگالی گرید سفارشی برای تکمیل برگه مشخصات لازم است.
- آزمون‌های کشش، خمش و ضربه شارپی با شکاف باید روی نمونه‌های تزریقی همان گرید انجام شود.
- دمای تغییر شکل حرارتی و دمای ذوب (DSC) باید برای گرید مشخص تعیین شود.
- جذب رطوبت طبق ISO 62 و رطوبت گرانول طبق ISO 15512 باید اندازه‌گیری و گزارش شود.
- دمای پیشنهادی مذاب و شرایط خشک‌کردن باید از برگه فنی تأمین‌کننده یا آزمون فرآیندی داخلی درج شود.


## پلی‌آمید PA66 (`polyamide-pa66`)

| پارامتر | واحد | مقدار | وضعیت | استاندارد آزمون | نوع |
|---|---|---|---|---|---|
| شاخص جریان مذاب (MFR) | g/10min | null | PENDING | ISO 1133-1 / ASTM D1238 | grade-specific |
| چگالی (Density) | g/cm³ | null | PENDING | ISO 1183-1 / ASTM D792 | grade-specific |
| استحکام کششی (Tensile Strength) | MPa | null | PENDING | ISO 527-1/-2 / ASTM D638 | grade-specific |
| مدول خمشی (Flexural Modulus) | MPa | null | PENDING | ISO 178 / ASTM D790 | grade-specific |
| استحکام خمشی (Flexural Strength) | MPa | null | PENDING | ISO 178 / ASTM D790 | grade-specific |
| مقاومت ضربه شارپی با شکاف (Notched Charpy Impact) | kJ/m² | null | PENDING | ISO 179-1 | grade-specific |
| دمای تغییر شکل حرارتی (HDT) | °C | null | PENDING | ISO 75-1/-2 / ASTM D648 | grade-specific |
| دمای ذوب (Melting Temperature, DSC) | °C | null | PENDING | ISO 11357-3 | grade-specific |
| دمای پیشنهادی مذاب در تزریق (Recommended Melt Temperature) | °C | null | PENDING | Supplier recommendation (no standard) | grade-specific |
| شرایط خشک‌کردن (Drying Conditions) | °C / h | null | PENDING | Supplier recommendation (no standard) | grade-specific |
| جذب رطوبت (Moisture Absorption) | % | null | PENDING | ISO 62 / ISO 15512 | grade-specific |

**آزمون‌ها و اطلاعات لازم برای تکمیل دیتاشیت:**

- اندازه‌گیری شاخص جریان مذاب و چگالی گرید سفارشی برای تکمیل برگه مشخصات لازم است.
- آزمون‌های کشش، خمش و ضربه شارپی با شکاف باید روی نمونه‌های تزریقی همان گرید انجام شود.
- دمای تغییر شکل حرارتی و دمای ذوب (DSC) باید برای گرید مشخص تعیین شود.
- جذب رطوبت طبق ISO 62 و رطوبت گرانول طبق ISO 15512 باید اندازه‌گیری و گزارش شود.
- دمای پیشنهادی مذاب و شرایط خشک‌کردن باید از برگه فنی تأمین‌کننده یا آزمون فرآیندی داخلی درج شود.


## پلی‌آمید PA6 تقویت‌شده با ۳۰ درصد الیاف شیشه (`polyamide-pa6-gf30`)

| پارامتر | واحد | مقدار | وضعیت | استاندارد آزمون | نوع |
|---|---|---|---|---|---|
| شاخص جریان مذاب (MFR) | g/10min | null | PENDING | ISO 1133-1 / ASTM D1238 | grade-specific |
| درصد الیاف شیشه (Glass Fiber Content, ash) | % | null | PENDING | ISO 3451-1 | grade-specific |
| چگالی (Density) | g/cm³ | null | PENDING | ISO 1183-1 / ASTM D792 | grade-specific |
| استحکام کششی (Tensile Strength) | MPa | null | PENDING | ISO 527-1/-2 / ASTM D638 | grade-specific |
| مدول خمشی (Flexural Modulus) | MPa | null | PENDING | ISO 178 / ASTM D790 | grade-specific |
| استحکام خمشی (Flexural Strength) | MPa | null | PENDING | ISO 178 / ASTM D790 | grade-specific |
| مقاومت ضربه شارپی با شکاف (Notched Charpy Impact) | kJ/m² | null | PENDING | ISO 179-1 | grade-specific |
| دمای تغییر شکل حرارتی (HDT) | °C | null | PENDING | ISO 75-1/-2 / ASTM D648 | grade-specific |
| دمای ذوب (Melting Temperature, DSC) | °C | null | PENDING | ISO 11357-3 | grade-specific |
| دمای پیشنهادی مذاب در تزریق (Recommended Melt Temperature) | °C | null | PENDING | Supplier recommendation (no standard) | grade-specific |
| شرایط خشک‌کردن (Drying Conditions) | °C / h | null | PENDING | Supplier recommendation (no standard) | grade-specific |
| جذب رطوبت (Moisture Absorption) | % | null | PENDING | ISO 62 / ISO 15512 | grade-specific |

**آزمون‌ها و اطلاعات لازم برای تکمیل دیتاشیت:**

- اندازه‌گیری شاخص جریان مذاب و چگالی گرید سفارشی برای تکمیل برگه مشخصات لازم است.
- درصد واقعی الیاف شیشه باید با آزمون خاکستر طبق ISO 3451-1 تأیید شود.
- آزمون‌های کشش، خمش و ضربه شارپی با شکاف باید روی نمونه‌های تزریقی همان گرید انجام شود.
- دمای تغییر شکل حرارتی و دمای ذوب (DSC) باید برای گرید مشخص تعیین شود.
- جذب رطوبت طبق ISO 62 و رطوبت گرانول طبق ISO 15512 باید اندازه‌گیری و گزارش شود.
- دمای پیشنهادی مذاب و شرایط خشک‌کردن باید از برگه فنی تأمین‌کننده یا آزمون فرآیندی داخلی درج شود.


## پلی‌آمید PA66 تقویت‌شده با ۳۰ درصد الیاف شیشه (`polyamide-pa66-gf30`)

| پارامتر | واحد | مقدار | وضعیت | استاندارد آزمون | نوع |
|---|---|---|---|---|---|
| شاخص جریان مذاب (MFR) | g/10min | null | PENDING | ISO 1133-1 / ASTM D1238 | grade-specific |
| درصد الیاف شیشه (Glass Fiber Content, ash) | % | null | PENDING | ISO 3451-1 | grade-specific |
| چگالی (Density) | g/cm³ | null | PENDING | ISO 1183-1 / ASTM D792 | grade-specific |
| استحکام کششی (Tensile Strength) | MPa | null | PENDING | ISO 527-1/-2 / ASTM D638 | grade-specific |
| مدول خمشی (Flexural Modulus) | MPa | null | PENDING | ISO 178 / ASTM D790 | grade-specific |
| استحکام خمشی (Flexural Strength) | MPa | null | PENDING | ISO 178 / ASTM D790 | grade-specific |
| مقاومت ضربه شارپی با شکاف (Notched Charpy Impact) | kJ/m² | null | PENDING | ISO 179-1 | grade-specific |
| دمای تغییر شکل حرارتی (HDT) | °C | null | PENDING | ISO 75-1/-2 / ASTM D648 | grade-specific |
| دمای ذوب (Melting Temperature, DSC) | °C | null | PENDING | ISO 11357-3 | grade-specific |
| دمای پیشنهادی مذاب در تزریق (Recommended Melt Temperature) | °C | null | PENDING | Supplier recommendation (no standard) | grade-specific |
| شرایط خشک‌کردن (Drying Conditions) | °C / h | null | PENDING | Supplier recommendation (no standard) | grade-specific |
| جذب رطوبت (Moisture Absorption) | % | null | PENDING | ISO 62 / ISO 15512 | grade-specific |

**آزمون‌ها و اطلاعات لازم برای تکمیل دیتاشیت:**

- اندازه‌گیری شاخص جریان مذاب و چگالی گرید سفارشی برای تکمیل برگه مشخصات لازم است.
- درصد واقعی الیاف شیشه باید با آزمون خاکستر طبق ISO 3451-1 تأیید شود.
- آزمون‌های کشش، خمش و ضربه شارپی با شکاف باید روی نمونه‌های تزریقی همان گرید انجام شود.
- دمای تغییر شکل حرارتی و دمای ذوب (DSC) باید برای گرید مشخص تعیین شود.
- جذب رطوبت طبق ISO 62 و رطوبت گرانول طبق ISO 15512 باید اندازه‌گیری و گزارش شود.
- دمای پیشنهادی مذاب و شرایط خشک‌کردن باید از برگه فنی تأمین‌کننده یا آزمون فرآیندی داخلی درج شود.


## پلی‌استال (POM) (`polyacetal-pom`)

| پارامتر | واحد | مقدار | وضعیت | استاندارد آزمون | نوع |
|---|---|---|---|---|---|
| شاخص جریان مذاب (Melt Flow Rate) | g/10min | null | PENDING | ISO 1133-1 / ASTM D1238 | grade-specific |
| چگالی (Density) | g/cm³ | null | PENDING | ISO 1183-1 / ASTM D792 | grade-specific |
| استحکام کششی (Tensile Strength) | MPa | null | PENDING | ISO 527-1/-2 / ASTM D638 | grade-specific |
| ازدیاد طول تا پارگی (Elongation at Break) | % | null | PENDING | ISO 527-1/-2 / ASTM D638 | grade-specific |
| مدول خمشی (Flexural Modulus) | MPa | null | PENDING | ISO 178 / ASTM D790 | grade-specific |
| استحکام خمشی (Flexural Strength) | MPa | null | PENDING | ISO 178 / ASTM D790 | grade-specific |
| مقاومت به ضربه شارپی شکاف‌دار (Notched Charpy Impact) | kJ/m² | null | PENDING | ISO 179-1 | grade-specific |
| دمای اعوجاج حرارتی (Heat Deflection Temperature) | °C | null | PENDING | ISO 75-1/-2 / ASTM D648 | grade-specific |
| دمای ذوب (Melting Temperature, DSC) | °C | null | PENDING | ISO 11357-3 | grade-specific |
| دمای پیشنهادی مذاب در تزریق (Recommended Melt Temperature) | °C | null | PENDING | توصیه تأمین‌کننده (بدون استاندارد) | grade-specific |
| شرایط خشک‌کردن (Drying Conditions) | °C / h | null | PENDING | توصیه تأمین‌کننده (بدون استاندارد) | grade-specific |

**آزمون‌ها و اطلاعات لازم برای تکمیل دیتاشیت:**

- شاخص جریان مذاب گرید عرضه‌شده باید طبق ISO 1133-1 اندازه‌گیری و ثبت شود.
- چگالی، استحکام کششی و ازدیاد طول تا پارگی باید از برگه فنی تأمین‌کننده یا آزمون آزمایشگاهی تکمیل شود.
- مدول و استحکام خمشی طبق ISO 178 و ضربه شارپی شکاف‌دار طبق ISO 179-1 لازم است.
- دمای اعوجاج حرارتی (ISO 75) و دمای ذوب با DSC طبق ISO 11357-3 باید تعیین شود.
- دمای پیشنهادی مذاب و شرایط خشک‌کردن باید از توصیه تأمین‌کننده مواد گرفته شود.


## پلی‌کربنات (PC) (`polycarbonate-pc`)

| پارامتر | واحد | مقدار | وضعیت | استاندارد آزمون | نوع |
|---|---|---|---|---|---|
| شاخص جریان مذاب (Melt Flow Rate) | g/10min | null | PENDING | ISO 1133-1 / ASTM D1238 | grade-specific |
| چگالی (Density) | g/cm³ | null | PENDING | ISO 1183-1 / ASTM D792 | grade-specific |
| استحکام کششی (Tensile Strength) | MPa | null | PENDING | ISO 527-1/-2 / ASTM D638 | grade-specific |
| مدول خمشی (Flexural Modulus) | MPa | null | PENDING | ISO 178 / ASTM D790 | grade-specific |
| استحکام خمشی (Flexural Strength) | MPa | null | PENDING | ISO 178 / ASTM D790 | grade-specific |
| مقاومت به ضربه آیزود شکاف‌دار (Notched Izod Impact) | kJ/m² (ISO) / J/m (ASTM) | null | PENDING | ISO 180 / ASTM D256 | grade-specific |
| مقاومت به ضربه شارپی شکاف‌دار (Notched Charpy Impact) | kJ/m² | null | PENDING | ISO 179-1 | grade-specific |
| دمای اعوجاج حرارتی (Heat Deflection Temperature) | °C | null | PENDING | ISO 75-1/-2 / ASTM D648 | grade-specific |
| دمای نرم‌شدن ویکات (Vicat Softening Temperature) | °C | null | PENDING | ISO 306 | grade-specific |
| دمای پیشنهادی مذاب در تزریق (Recommended Melt Temperature) | °C | null | PENDING | توصیه تأمین‌کننده (بدون استاندارد) | grade-specific |
| شرایط خشک‌کردن (Drying Conditions) | °C / h | null | PENDING | توصیه تأمین‌کننده (بدون استاندارد) | grade-specific |
| رطوبت مجاز پیش از فرایند (Moisture Content) | % | null | PENDING | ISO 15512 | grade-specific |

**آزمون‌ها و اطلاعات لازم برای تکمیل دیتاشیت:**

- شاخص جریان مذاب طبق ISO 1133-1 با شرایط آزمون اعلام‌شده برای گرید عرضه‌شده لازم است.
- چگالی، استحکام کششی و خواص خمشی (ISO 527 و ISO 178) باید از برگه فنی یا آزمون تکمیل شود.
- مقاومت به ضربه شکاف‌دار آیزود (ISO 180) و شارپی (ISO 179-1) باید ثبت شود.
- دمای اعوجاج حرارتی (ISO 75) و دمای نرم‌شدن ویکات (ISO 306) برای تکمیل خواص حرارتی لازم است.
- شرایط خشک‌کردن، رطوبت مجاز پیش از فرایند (ISO 15512) و دمای پیشنهادی مذاب باید از تأمین‌کننده دریافت شود.


## گرانول ای‌بی‌اس (ABS) (`abs`)

| پارامتر | واحد | مقدار | وضعیت | استاندارد آزمون | نوع |
|---|---|---|---|---|---|
| شاخص جریان مذاب (Melt Flow Rate) | g/10min | null | PENDING | ISO 1133-1 / ASTM D1238 | grade-specific |
| چگالی (Density) | g/cm³ | null | PENDING | ISO 1183-1 / ASTM D792 | grade-specific |
| استحکام کششی (Tensile Strength) | MPa | null | PENDING | ISO 527-1/-2 / ASTM D638 | grade-specific |
| مدول خمشی (Flexural Modulus) | MPa | null | PENDING | ISO 178 / ASTM D790 | grade-specific |
| استحکام خمشی (Flexural Strength) | MPa | null | PENDING | ISO 178 / ASTM D790 | grade-specific |
| مقاومت به ضربه آیزود شکاف‌دار (Notched Izod Impact) | kJ/m² (ISO) / J/m (ASTM) | null | PENDING | ISO 180 / ASTM D256 | grade-specific |
| مقاومت به ضربه شارپی شکاف‌دار (Notched Charpy Impact) | kJ/m² | null | PENDING | ISO 179-1 | grade-specific |
| دمای اعوجاج حرارتی (Heat Deflection Temperature) | °C | null | PENDING | ISO 75-1/-2 / ASTM D648 | grade-specific |
| دمای نرم‌شدن ویکات (Vicat Softening Temperature) | °C | null | PENDING | ISO 306 | grade-specific |
| دمای پیشنهادی مذاب در تزریق (Recommended Melt Temperature) | °C | null | PENDING | توصیه تأمین‌کننده (بدون استاندارد) | grade-specific |
| شرایط خشک‌کردن (Drying Conditions) | °C / h | null | PENDING | توصیه تأمین‌کننده (بدون استاندارد) | grade-specific |

**آزمون‌ها و اطلاعات لازم برای تکمیل دیتاشیت:**

- شاخص جریان مذاب گرید عرضه‌شده طبق ISO 1133-1 باید ثبت شود.
- چگالی (ISO 1183-1)، استحکام کششی (ISO 527) و خواص خمشی (ISO 178) باید تکمیل شود.
- مقاومت به ضربه شکاف‌دار آیزود (ISO 180) و شارپی (ISO 179-1) لازم است.
- دمای اعوجاج حرارتی (ISO 75) و دمای نرم‌شدن ویکات (ISO 306) باید تعیین شود.
- دمای پیشنهادی مذاب و شرایط خشک‌کردن باید از توصیه تأمین‌کننده دریافت شود.


## پلی‌پروپیلن تقویت‌شده با ۳۰ درصد الیاف شیشه (`polypropylene-pp-gf30`)

| پارامتر | واحد | مقدار | وضعیت | استاندارد آزمون | نوع |
|---|---|---|---|---|---|
| شاخص جریان مذاب (MFR) | g/10min | null | PENDING | ISO 1133-1 / ASTM D1238 | grade-specific |
| چگالی (Density) | g/cm³ | null | PENDING | ISO 1183-1 / ASTM D792 | grade-specific |
| مقدار الیاف شیشه (Glass fiber content) | % | null | PENDING | ISO 3451-1 | grade-specific |
| استحکام کششی (Tensile strength) | MPa | null | PENDING | ISO 527-1/-2 / ASTM D638 | grade-specific |
| ازدیاد طول در شکست (Elongation at break) | % | null | PENDING | ISO 527-1/-2 / ASTM D638 | grade-specific |
| مدول خمشی (Flexural modulus) | MPa | null | PENDING | ISO 178 / ASTM D790 | grade-specific |
| استحکام خمشی (Flexural strength) | MPa | null | PENDING | ISO 178 / ASTM D790 | grade-specific |
| ضربه شارپی با شکاف (Charpy notched impact) | kJ/m² | null | PENDING | ISO 179-1 | grade-specific |
| ضربه آیزود با شکاف (Izod notched impact) | kJ/m² / J/m | null | PENDING | ISO 180 / ASTM D256 | grade-specific |
| دمای خمش حرارتی (HDT) | °C | null | PENDING | ISO 75-1/-2 / ASTM D648 | grade-specific |
| دمای ذوب (Melting temperature) | °C | null | PENDING | ISO 11357-3 (DSC) | grade-specific |
| دمای پیشنهادی فرآیند/مذاب (Recommended melt temperature) | °C | null | PENDING | توصیه تأمین‌کننده (بدون استاندارد) | grade-specific |

**آزمون‌ها و اطلاعات لازم برای تکمیل دیتاشیت:**

- اندازه‌گیری شاخص جریان مذاب و چگالی برای گرید سفارشی لازم است.
- مقدار واقعی الیاف شیشه باید با آزمون خاکستر طبق ISO 3451-1 تأیید شود.
- آزمون‌های کشش، خمش و ضربه شارپی یا آیزود برای تکمیل بخش مکانیکی دیتاشیت مورد نیاز است.
- دمای خمش حرارتی و دمای ذوب (DSC) باید برای بخش حرارتی دیتاشیت تعیین شود.
- دمای پیشنهادی فرآیند و شرایط خشک‌کردن باید از توصیه تأمین‌کننده یا آزمون تزریق استخراج شود.


## پلی‌پروپیلن تقویت‌شده با تالک (`polypropylene-pp-talc`)

| پارامتر | واحد | مقدار | وضعیت | استاندارد آزمون | نوع |
|---|---|---|---|---|---|
| شاخص جریان مذاب (MFR) | g/10min | null | PENDING | ISO 1133-1 / ASTM D1238 | grade-specific |
| چگالی (Density) | g/cm³ | null | PENDING | ISO 1183-1 / ASTM D792 | grade-specific |
| مقدار تالک (Talc content) | % | null | PENDING | ISO 3451-1 | grade-specific |
| استحکام کششی (Tensile strength) | MPa | null | PENDING | ISO 527-1/-2 / ASTM D638 | grade-specific |
| مدول خمشی (Flexural modulus) | MPa | null | PENDING | ISO 178 / ASTM D790 | grade-specific |
| استحکام خمشی (Flexural strength) | MPa | null | PENDING | ISO 178 / ASTM D790 | grade-specific |
| ضربه شارپی با شکاف (Charpy notched impact) | kJ/m² | null | PENDING | ISO 179-1 | grade-specific |
| ضربه آیزود با شکاف (Izod notched impact) | kJ/m² / J/m | null | PENDING | ISO 180 / ASTM D256 | grade-specific |
| دمای خمش حرارتی (HDT) | °C | null | PENDING | ISO 75-1/-2 / ASTM D648 | grade-specific |
| دمای ذوب (Melting temperature) | °C | null | PENDING | ISO 11357-3 (DSC) | grade-specific |
| دمای پیشنهادی فرآیند/مذاب (Recommended melt temperature) | °C | null | PENDING | توصیه تأمین‌کننده (بدون استاندارد) | grade-specific |

**آزمون‌ها و اطلاعات لازم برای تکمیل دیتاشیت:**

- مقدار تالک گرید سفارشی باید با آزمون خاکستر طبق ISO 3451-1 تعیین شود.
- شاخص جریان مذاب و چگالی برای مقایسه گریدها و تنظیم فرآیند لازم است.
- آزمون‌های کشش، خمش و ضربه با شکاف برای سنجش تعادل سفتی و چقرمگی مورد نیاز است.
- دمای خمش حرارتی و دمای ذوب (DSC) باید برای بخش حرارتی دیتاشیت اندازه‌گیری شود.
- دمای پیشنهادی فرآیند و نیاز به خشک‌کردن باید از توصیه تأمین‌کننده یا آزمون تزریق تأیید شود.

