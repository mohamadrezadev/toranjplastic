## Context

The 5 polymer family pages in `frontend/src/lib/material-families.ts` already have targeted `metaTitle` and `metaDescription` strings, whereas the `/materials` hub (`frontend/src/app/(public)/(content)/materials/page.tsx`) still had a defensive disclaimer in its `metaDescription`.

## Decisions

- **Keep non-ecommerce compliance while improving CTR:** Replace the defensive disclaimer in `/materials` `description` with concise B2B buyer language (`PP، ABS، PA6/PA66-GF30، POM، PC`، `کیسه‌ای ۲۵ کیلویی و تناژ`، `پیش‌فاکتور رسمی`) while keeping the full disclaimer in the page body FAQ (`MATERIAL_HUB_FAQ`).

## Risks / Trade-offs

- Takes effect on live SERPs after frontend deployment and Google's next recrawl of `/materials`.
