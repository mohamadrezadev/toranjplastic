## MODIFIED Requirements

### Requirement: Clear responsive response experience
The customer UI SHALL show the current quotation number, version, line items (each displaying description, quantity with unit, **«بهای واحد» (`unitPriceRials`)**, and **«مبلغ کل» (`lineTotalRials`)** using tabular LTR numerals), totals, expiry and immutable commercial summary before explicit accept or reject confirmation. On desktop and tablet viewports (`> 35rem`), quotation item rows SHALL align cleanly in a 4-column grid (`شرح قلم`, `مقدار`, `بهای واحد`, `مبلغ کل`); on narrow mobile viewports (`360px` and `390px`), item rows SHALL stack with explicit «بهای واحد» and «مبلغ کل» labels and zero horizontal overflow. It SHALL display pending, success, already-answered, expired and conflict states in Persian RTL without automatic mutation retry and without any cart, online payment, or live inventory claim. Admin detail SHALL show response status/time and only backend-provided allowed transitions. Both SHALL remain usable at 360, 390, 768 and 1280 pixels in light and dark themes.

#### Scenario: Customer confirms on mobile
- **WHEN** the owner responds at 360 or 390 pixels
- **THEN** the summary, accept/reject distinction, confirmation, focus and feedback SHALL remain readable and touch/keyboard usable without unintended overflow

#### Scenario: Customer reviews unit prices and confirms on mobile or desktop
- **WHEN** the owner views a sent quotation at 360, 390, 768, or 1280 pixels in light or dark theme
- **THEN** every line item SHALL display its `unitPriceRials` («بهای واحد») and `lineTotalRials` («مبلغ کل») in tabular LTR digits before the totals and accept/reject controls
- **AND** the summary, accept/reject distinction, confirmation, focus and feedback SHALL remain readable and touch/keyboard usable without unintended overflow

#### Scenario: Response conflicts with a newer version
- **WHEN** submission returns a quotation or inquiry version conflict
- **THEN** the UI SHALL explain that the offer changed, provide an explicit refresh action, and SHALL NOT silently retry

#### Scenario: Non-owner probes customer quotation endpoints
- **WHEN** a non-owner customer requests quotation data or submits accept/reject for another user's inquiry
- **THEN** the backend SHALL deny the operation with a safe 404/403 and reveal no quotation line items, unit prices, or totals
