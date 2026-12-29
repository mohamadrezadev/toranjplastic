# Change: Materials Hub Commercial B2B Meta Optimization

## Why

Google Search Console shows strong early traction on polymer material queries (`pa66-gf30`, `pom-c`, `pp gf30`, `پلاستیک مقاوم به حرارت`), while `/materials` currently uses a defensive meta description (`حضور در فهرست به معنی تضمین موجودی، قیمت یا زمان تحویل نیست`) that reduces CTR in organic search results.

## What Changes

- Update `pageTitle` and `description` in `frontend/src/app/(public)/(content)/materials/page.tsx` to B2B commercial phrasing highlighting polymer families (`PP`, `ABS`, `PA6/PA66-GF30`, `POM`, `PC`), 25kg bag & bulk inquiry, and official proforma invoice (`پیش‌فاکتور رسمی`) while remaining strictly compliant with non-ecommerce v1 rules (no automated prices, cart, or live stock claims).
- Add a unit test assertion in `frontend/src/app/(public)/(content)/materials/material-pages.test.tsx` verifying `/materials` metadata includes commercial polymer families and `پیش‌فاکتور رسمی` without ecommerce claims.

## Impact

- Affected specs: `public-seo-rendering`
- Affected code: `frontend/src/app/(public)/(content)/materials/page.tsx`, `frontend/src/app/(public)/(content)/materials/material-pages.test.tsx`
