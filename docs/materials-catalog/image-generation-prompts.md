# پرامپت‌های تولید تصویر

همه تصاویر با مدل تولید تصویر ساخته شده‌اند و **تصویر نمایشی** هستند، نه عکس گرید واقعی ترنج. رنگ گرانول‌ها «طبیعی/بی‌رنگ» فرض شده و نشان‌دهنده رنگ یا گرید قطعی محصول نیست.

## سبک مشترک
- پس‌زمینه یکپارچه خاکستری روشن گرم، نور نرم از بالا-چپ، عمق میدان کم، بدون متن/لوگو/برند/واترمارک.
- تصویر main مرجع سبک برای detail همان ماده بوده است (image reference).
- خروجی: main 1200×900، application 1600×1000، detail 1600×1200، WebP (کیفیت ۸۰–۸۲).

## پرامپت پایه main

```
Professional industrial product photograph of a small mound of natural (uncolored) {X} plastic pellets on a seamless warm light-grey studio background. 4:3 landscape, mound centered with empty space around it, soft diffused top-left key light, gentle soft shadow, shallow depth of field. Clean B2B catalog style, realistic. No text, no labels, no logos, no watermark, no packaging, no props.
```

## پرامپت پایه detail

```
Macro close-up of the same pellets as the reference: {X} pellets filling the frame, sharp focus on foreground pellets (cut faces/surface texture), shallow depth of field, same soft studio lighting. 4:3 landscape. No text, no logos, no watermark.
```

## پرامپت پایه application

```
Realistic industrial photograph, wide 16:10 landscape: {SCENE}, clean factory, soft daylight, professional B2B catalog look. No text, no logos, no brand names, no watermark.
```

## مقادیر هر ماده

| key | {X} گرانول | {SCENE} کاربرد |
|---|---|---|
| pa6 | polyamide 6 — short cylindrical, milky off-white, slightly translucent | injection-molded natural polyamide parts (cable ties, bushings, small gears, clips) on a light grey workbench, blurred injection machine behind |
| pa66 | polyamide 66 — short cylindrical, slightly glossy, pale ivory, slightly translucent | automotive engine-bay plastic components (radiator end tank, harness connectors, coolant fitting) |
| pa6-gf30 | glass-fiber reinforced polyamide 6 — matte, slightly rough, opaque creamy-beige, fibrous cut ends | rigid black GF-reinforced structural parts (power-tool housing halves, bracket, fan hub) on a steel workbench |
| pa66-gf30 | glass-fiber reinforced polyamide 66 — opaque, matte, warm beige, fibrous cut ends | black GF-reinforced under-hood parts (engine mount bracket, intake manifold section, pedal bracket) in an engineering lab |
| pom | polyacetal (POM) — lens-shaped and short cylindrical, opaque bright white, satin sheen | white acetal precision gears (spur, worm), rollers and snap-fit clips on a workbench |
| pc | polycarbonate — water-clear transparent short cylinders with refractions | clear polycarbonate parts (light diffuser cover, machine guard window, transparent enclosure lid) |
| abs | ABS — opaque light ivory-cream, semi-gloss | light grey/off-white ABS housings (appliance housing, electronics enclosure, vacuum cleaner shell); background without machine nameplates |
| pp-gf30 | glass-fiber reinforced polypropylene — longer cylinders, matte fibrous surface, light greyish-white | dark grey GF-reinforced PP automotive front-end carrier and door module on a stand |
| pp-talc | talc-filled polypropylene — opaque, chalky matte, pale grey-white | matte grey talc-filled PP parts (dashboard panel, AC unit housing, washing-machine inner cover) |

## بازبینی انجام‌شده
- abs/application یک بار به‌دلیل دیده‌شدن نام برند روی دستگاه تزریق دوباره ساخته شد.
- pa66-gf30/main یک بار به‌دلیل ناهماهنگی (سینی فلزی) دوباره ساخته شد.