## ADDED Requirements

### Requirement: Phone links and inquiry form submissions emit PII-free Umami conversion events
Direct phone links (`tel:`) in the public footer and `/contact` page, as well as valid inquiry form submissions in `/inquiry`, MUST emit privacy-safe Umami custom events containing only static non-PII metadata (`placement`, `channel`, or `kind`) and MUST remain safe no-ops when Umami is unavailable or throws.

#### Scenario: User clicks a phone link in the footer or contact page
- **WHEN** a visitor clicks a `tel:` link in `Footer` or `/contact`
- **THEN** `window.umami.track("phone_cta_click", { placement, channel })` is called without any phone number or personal data

#### Scenario: User submits an inquiry form
- **WHEN** a visitor submits a valid form in `InquiryForm`
- **THEN** `window.umami.track("inquiry_form_submit", { kind })` is called without any form values or personal data
