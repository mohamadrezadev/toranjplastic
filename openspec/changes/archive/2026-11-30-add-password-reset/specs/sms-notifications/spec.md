## MODIFIED Requirements

### Requirement: Provider-neutral SMS transmission
The notification module SHALL provide a provider-neutral interface for sending transactional SMS notifications using approved message templates (`INQUIRY_CREATED_ADMIN`, `QUOTATION_ISSUED_CUSTOMER`, `INQUIRY_MESSAGE_CUSTOMER`, and `PASSWORD_RESET_OTP`). It SHALL support configurable providers including a development/test MockProvider and production gateway adapters.

#### Scenario: Transactional SMS sent successfully
- **WHEN** a valid notification request is dispatched with recipient phone number, template name, and approved parameters
- **THEN** the active SMS provider SHALL transmit the message and return a success receipt

#### Scenario: Password reset OTP SMS sent without logging raw code
- **WHEN** `PASSWORD_RESET_OTP` is dispatched with a recipient mobile number and 6-digit OTP code
- **THEN** the active SMS provider transmits the OTP message and any debug/audit log redacts or omits the raw OTP code

#### Scenario: SMS transmission fails without breaking caller
- **WHEN** the SMS provider encounters a network error, invalid gateway credentials, or upstream failure
- **THEN** the notification module SHALL log an error without throwing an unhandled exception or rolling back the business transaction
