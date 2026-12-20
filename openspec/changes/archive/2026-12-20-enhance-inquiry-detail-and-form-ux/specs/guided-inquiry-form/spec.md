## MODIFIED Requirements

### Requirement: Categorized single-page inquiry forms
The frontend SHALL present each inquiry type (`product`, `injection`, `material`, `contact`) as a categorized, concise single-page form tailored to that inquiry type, showing only essential required and primary fields up front and placing secondary technical and delivery fields inside a clearly labelled collapsible «اطلاعات تکمیلی (اختیاری)» section. When opened from a product, category, injection service, material, or polymer family page, the form SHALL preserve that context across authentication redirects and pre-select the corresponding item, category, or polymer name. On `/inquiry/product`, selecting a category with zero matching published products SHALL clear any incompatible `productId`, SHALL NOT silently fall back to displaying products from other categories, SHALL display a neutral Persian guidance message, and SHALL prevent submitting without a valid selected product.

#### Scenario: Customer opens a categorized inquiry form
- **WHEN** an authenticated customer opens `/inquiry/product`, `/inquiry/injection`, `/inquiry/material`, or `/inquiry/contact`
- **THEN** only the fields relevant to that inquiry category SHALL be displayed on one concise page with primary fields immediately visible and optional technical/delivery fields collapsed inside «اطلاعات تکمیلی (اختیاری)»

#### Scenario: Customer selects an empty product category on `/inquiry/product`
- **WHEN** a customer selects a category that currently has zero published products
- **THEN** the product selector SHALL NOT fall back to all products from other categories
- **AND** the UI SHALL display a neutral Persian guidance message («در این دسته‌بندی هنوز محصول منتشرشده‌ای وجود ندارد — لطفاً دسته‌بندی دیگری را انتخاب کنید یا در بخش «تماس عمومی» پیام بگذارید.») and show «— محصولی منتشر نشده —» without allowing an invalid empty submission

#### Scenario: Unauthenticated customer starts an inquiry from a product or material page
- **WHEN** an unauthenticated visitor opens `/inquiry/product?slug=industrial-basket` or `/inquiry/material?family=polyamide`
- **THEN** login and registration redirects SHALL preserve the exact `next` destination and query parameters so that upon completing authentication the customer returns to the pre-selected inquiry form

#### Scenario: Customer does not know technical terminology
- **WHEN** a customer opens `/inquiry/injection` or `/inquiry/material`
- **THEN** specialized inputs such as `moldStatus` and `materialCondition` SHALL provide plain-language options including «اطلاع ندارم» rather than forcing free-text jargon

### Requirement: Responsive single-page inquiry interaction
The categorized single-page inquiry forms and type chooser SHALL remain usable in Persian RTL at 360, 390, 768, and 1280 pixel widths in light and dark themes, preserving clean `<fieldset>`/`<legend>` vertical rhythm without CSS `float` collisions, minimum 44x44 touch targets, visible focus rings, safe spacing above portal navigation, and zero horizontal overflow. On `/inquiry/injection`, the optional `attachmentField` SHALL preview the selected filename (LTR-isolated and safely wrapped) and formatted size (KB/MB), and SHALL provide a keyboard-accessible `×` remove button (`>= 44x44px` on mobile) that clears the underlying file input before submission.

#### Scenario: Customer completes an inquiry on mobile
- **WHEN** the inquiry chooser or single-page form is used at 360 or 390 pixels
- **THEN** all fields, legends, collapsible optional sections, and actions SHALL stack cleanly with at least 44x44 touch targets and zero horizontal overflow

#### Scenario: Customer selects and removes an attachment before submitting `/inquiry/injection`
- **WHEN** an authenticated customer selects a file in the attachment input on `/inquiry/injection` and then activates the `×` remove button
- **THEN** the UI SHALL display the filename and formatted size upon selection and SHALL clear both the visible preview chip and the underlying `<input type="file" name="attachment">` value upon removal so no file is submitted
- **AND** unauthenticated visitors SHALL still be redirected to login without uploading or accessing private inquiry attachments
