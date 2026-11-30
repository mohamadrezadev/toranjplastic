# Add Account Profile and SEO-Safe Search

## Why
1. Customers (and staff using `/account`) currently have no screen or backend API to view/edit their profile (`displayName`, `email`, `companyName`) or change their password (`currentPassword` -> `newPassword`).
2. Public catalog pages (`/products`, `/materials`, `/injection-molding`, `/articles`) and admin CMS list tables (`/admin/products`, `/admin/categories`, `/admin/services`, `/admin/materials`, `/admin/articles`, `/admin/pages`) have no text search (`q`), and public search URLs must remain strictly SEO-safe (`noindex, follow` + canonical to base path).

## Capabilities
- `account-profile`
- `catalog-and-admin-search`

## Non-goals
- SMS OTP forgot-password reset is out of scope until a production SMS provider (`SMS_PROVIDER`, `SMS_API_KEY`) is configured.
- No cart, pricing, live inventory, or unapproved commercial claims are introduced.
