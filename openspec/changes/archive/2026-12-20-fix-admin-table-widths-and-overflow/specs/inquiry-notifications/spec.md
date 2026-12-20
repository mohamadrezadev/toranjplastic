## ADDED Requirements

### Requirement: Responsive SMS delivery history table
The `/admin/notifications` SMS delivery history table SHALL apply proportional non-equal 7-column widths at desktop widths (`1056px` and `1280px`) giving wider space to template/error and date-time columns while keeping the attempt count compact, SHALL isolate masked recipients and providers with `DirectionalData`, SHALL prevent desktop container horizontal overflow, and SHALL switch to readable mobile cards at `<= 48rem` (`360px`, `390px`, and `768px`) in light and dark RTL themes.

#### Scenario: Admin views SMS delivery history on desktop and mobile
- **WHEN** an authorized admin or sales operator opens `/admin/notifications` in light or dark theme at `360`, `390`, `768`, `1056`, or `1280` pixels
- **THEN** the desktop table SHALL render proportional column widths with zero horizontal container overflow and narrow viewports (`<= 48rem`) SHALL present mobile cards without document-level horizontal overflow
