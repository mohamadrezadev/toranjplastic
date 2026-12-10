# Proposal: Admin User Directory, Role Assignment & Role-Change History

## Summary
Enable authorized administrators (`STAFF_MANAGEMENT` capability) to browse and search all registered user accounts (both customers and staff) in a dedicated `/admin/users` workspace, promote `CUSTOMER` accounts to staff roles (`ADMIN`, `SALES`, `OPERATOR`), change roles among management tiers, revoke management access back to `CUSTOMER`, manage account active/disabled status, and inspect an immutable role-change history (`UserRoleHistory`).

## Affected Capabilities
- `user-role-management` (new capability for full-lifecycle user directory, role assignment/revocation, and role-change history)
- Compatibility preserved with `staff-access-management` (`/api/v1/admin/staff` and `/admin/staff`) and `role-authorization` (4 fixed PRD roles and server-side capability enforcement)

## Non-Goals
- No ecommerce functionality (cart, online checkout, pricing, inventory).
- No new roles beyond the 4 PRD v1.2 roles (`CUSTOMER`, `ADMIN`, `SALES`, `OPERATOR`) and no per-user custom permission overrides.
- No hard deletion of user accounts.
- No self-registration role selection or client-supplied privilege elevation.
- No change to `bootstrapAdmin` CLI flow for initial administrator provisioning.
