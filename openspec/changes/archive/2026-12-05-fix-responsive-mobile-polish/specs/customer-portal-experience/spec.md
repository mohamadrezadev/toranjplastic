## ADDED Requirements

### Requirement: Mobile customer portal header and bottom navigation avoid overlap and label clipping
The Customer Portal shell SHALL render its sticky mobile header and fixed bottom navigation bar in Persian RTL without overlapping the brand wordmark or clipping tab labels at widths `360px` and `390px`.

#### Scenario: Admin-capable user views customer portal at 360px
- **WHEN** an authenticated user with `MANAGEMENT_ACCESS` opens `/account` or `/inquiry` at `360x800`
- **THEN** the `ورود به پنل مدیریت` and `خروج امن` actions sit cleanly on their own compact header row without overlapping the `Toranj` brand wordmark
- **AND** no document-level horizontal overflow occurs.

#### Scenario: Customer without management capability views mobile portal
- **WHEN** an authenticated `Customer` without `MANAGEMENT_ACCESS` opens `/account` at `360x800`
- **THEN** the `ورود به پنل مدیریت` link is NOT rendered
- **AND** all four bottom navigation labels (`نمای کلی`, `درخواست‌ها`, `درخواست جدید`, `پروفایل`) render completely unclipped at `360px` and `390px`.
