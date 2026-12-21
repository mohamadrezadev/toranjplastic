## ADDED Requirements

### Requirement: Balanced quick-start overview banner wrapping
On `/account`, the «شروع سریع» hero banner SHALL use clear Persian copy aligned with the approved dashboard prototype (`نوع درخواست را انتخاب کنید و فقط اطلاعاتی را که از آن مطمئن هستید ثبت نمایید.`) with `text-wrap: pretty` and balanced hero spacing so no single-word orphan line break occurs across `360`, `390`, `768`, `1100`, and `1280` pixel widths.

#### Scenario: Customer views quick-start banner across desktop and mobile widths
- **WHEN** an authenticated customer opens `/account` at `360`, `390`, `768`, `1100`, or `1280` pixel widths in light or dark theme
- **THEN** the «شروع سریع» paragraph SHALL NOT break with a single orphan word on its final line and SHALL NOT cause horizontal overflow

### Requirement: Real customer inquiry status summary on overview
On `/account`, when `GET /api/v1/inquiries/summary` resolves with valid owner-scoped counts (`total`, `open`, `quoted`), the overview SHALL render a summary strip displaying `درخواست‌های باز`, `پیشنهاد در انتظار پاسخ`, and `کل درخواست‌ها` using Design System v2 tokens. When the summary endpoint fails or is unavailable, the summary strip SHALL be omitted cleanly without fabricating `0` or sample counts.

#### Scenario: Customer overview loads real summary counters
- **WHEN** an authenticated customer opens `/account` and `GET /api/v1/inquiries/summary` returns `{ total: 3, open: 2, quoted: 1 }`
- **THEN** the overview SHALL display localized Persian counters for `درخواست‌های باز`, `پیشنهاد در انتظار پاسخ`, and `کل درخواست‌ها`

#### Scenario: Customer inquiry summary service fails
- **WHEN** `GET /api/v1/inquiries/summary` rejects or returns an error on `/account`
- **THEN** `/account` SHALL still render its navigation and quick-start banner cleanly and MUST NOT display fabricated fallback `0` counters
