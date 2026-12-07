## ADDED Requirements

### Requirement: Prioritized LCP hero media and GPU-composited loading skeletons
The public home hero image SHALL declare `preload` and `fetchPriority="high"` and MUST NOT lazy-load, and capability card images SHALL declare accurate natural `width` and `height` dimensions matching their source assets. Card image loading skeletons (`.mediaLoading`) SHALL animate only GPU-composited properties (`opacity` or `transform`) rather than `background-position` and SHALL respect `prefers-reduced-motion: reduce`.

#### Scenario: Visitor loads the public home page on a constrained mobile network
- **WHEN** the home page renders its primary campaign hero artwork and three capability banners at 360, 390, 768, or 1280 pixels
- **THEN** the campaign hero `<img>` SHALL expose `fetchpriority="high"` without `loading="lazy"`
- **AND** each capability banner `<img>` SHALL declare its true natural `width` and `height` attributes (`1122x1402` for injection services and materials, `1200x1200` for spice dispenser).

#### Scenario: Lazy card media waits to load
- **WHEN** a `SkeletonImage` inside `ContentCard` is awaiting load with `.mediaLoading`
- **THEN** its keyframe animation SHALL animate `opacity` rather than `background-position`
- **AND** when `prefers-reduced-motion: reduce` is active, the loading animation SHALL be disabled.

### Requirement: Distinct accessible names for card detail actions
Every `ContentCard` detail link (`مشاهده جزئیات`) SHALL expose an accessible Persian name that includes the item's title while preserving the visible Persian text (`مشاهده جزئیات ←`) and RTL reading order at 360, 390, 768, and 1280 pixels.

#### Scenario: Multiple cards appear in a collection or home articles band
- **WHEN** two or more `ContentCard` components render with different titles and destinations
- **THEN** each card's detail link SHALL remain visibly labeled `مشاهده جزئیات ←`
- **AND** its accessible name SHALL be `مشاهده جزئیات <title>` so assistive technology and accessibility audits distinguish every destination.
