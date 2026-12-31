## ADDED Requirements

### Requirement: Official social identity in Organization JSON-LD and Footer
`organizationJsonLd()` SHALL include `sameAs` with `https://www.instagram.com/toranjplasticir`, and the shared public `Footer` SHALL render a visible, accessible link to `https://www.instagram.com/toranjplasticir`.

#### Scenario: Public site renders Instagram entity link
- **WHEN** `organizationJsonLd()` and `Footer` are rendered
- **THEN** `organizationJsonLd().sameAs` contains `https://www.instagram.com/toranjplasticir`
- **AND** `Footer` includes a link to `https://www.instagram.com/toranjplasticir`
