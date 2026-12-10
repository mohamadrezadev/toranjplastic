# guided-inquiry-form Delta Specification

## REMOVED Requirements

### Requirement: Guided inquiry steps
**Reason**: Replaced by categorized single-page smart inquiry forms (`product`, `injection`, `material`, `contact`) with collapsible optional technical/delivery details.

### Requirement: Step-boundary validation
**Reason**: Replaced by inline single-page client validation with native accessible messages and value preservation.

### Requirement: Final-only submission
**Reason**: Replaced by immediate single-page submission with double-submit guard, `idempotencyKey`, and honeypot protection.

### Requirement: Responsive wizard interaction
**Reason**: Replaced by responsive single-page categorized inquiry layout requirements across 360/390/768/1280 widths.

## ADDED Requirements

### Requirement: Categorized single-page inquiry forms
The frontend SHALL present each inquiry type (`product`, `injection`, `material`, `contact`) as a categorized, concise single-page form tailored to that inquiry type, showing only essential required and primary fields up front and placing secondary technical and delivery fields inside a clearly labelled collapsible «اطلاعات تکمیلی (اختیاری)» section. When opened from a product, category, injection service, material, or polymer family page, the form SHALL preserve that context across authentication redirects and pre-select the corresponding item, category, or polymer name.

#### Scenario: Customer opens a categorized inquiry form
- **WHEN** an authenticated customer opens `/inquiry/product`, `/inquiry/injection`, `/inquiry/material`, or `/inquiry/contact`
- **THEN** only the fields relevant to that inquiry category SHALL be displayed on one concise page with primary fields immediately visible and optional technical/delivery fields collapsed inside «اطلاعات تکمیلی (اختیاری)»

#### Scenario: Unauthenticated customer starts an inquiry from a product or material page
- **WHEN** an unauthenticated visitor opens `/inquiry/product?slug=industrial-basket` or `/inquiry/material?family=polyamide`
- **THEN** login and registration redirects SHALL preserve the exact `next` destination and query parameters so that upon completing authentication the customer returns to the pre-selected inquiry form

#### Scenario: Customer does not know technical terminology
- **WHEN** a customer opens `/inquiry/injection` or `/inquiry/material`
- **THEN** specialized inputs such as `moldStatus` and `materialCondition` SHALL provide plain-language options including «اطلاع ندارم» rather than forcing free-text jargon

### Requirement: Inline single-page validation and preservation
The frontend MUST validate required and minimum-length inputs inline before submission using native accessible validation with clear Persian field messages, and SHALL preserve all entered values across client validation errors, server validation errors, duplicate warnings, or temporary network failures.

#### Scenario: Validation or server error occurs on submit
- **WHEN** the customer submits invalid input or receives a server error (400, 409, 429, or 503)
- **THEN** the form SHALL display a clear Persian error message adjacent to the submit action (with a link to the existing inquiry when duplicate-blocked) and MUST retain all values entered by the customer

### Requirement: Protected single-page submission
The frontend SHALL render one explicit submit action («ثبت درخواست») per inquiry form, disable it immediately while submission is in flight (`isLoading` and synchronous double-submit guard), and include an explicit per-form `idempotencyKey` plus an accessible-hidden honeypot field. Submission MUST remain independent of SMS/notification delivery failures.

#### Scenario: Customer submits a valid inquiry
- **WHEN** the customer clicks «ثبت درخواست» once or repeatedly while pending
- **THEN** the client SHALL send at most one submission with `idempotencyKey` and redirect to the created inquiry detail page displaying its readable tracking code

### Requirement: Responsive single-page inquiry interaction
The categorized single-page inquiry forms and type chooser SHALL remain usable in Persian RTL at 360, 390, 768, and 1280 pixel widths in light and dark themes, preserving minimum 44x44 touch targets, visible focus rings, safe spacing above portal navigation, and zero horizontal overflow.

#### Scenario: Customer completes an inquiry on mobile
- **WHEN** the inquiry chooser or single-page form is used at 360 or 390 pixels
- **THEN** all fields, collapsible optional sections, and actions SHALL stack cleanly with at least 44x44 touch targets and zero horizontal overflow
