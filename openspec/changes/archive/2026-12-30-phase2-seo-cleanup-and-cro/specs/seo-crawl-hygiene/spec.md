## ADDED Requirements

### Requirement: Malformed legacy crawl path redirects
The frontend SHALL permanently redirect malformed root crawl paths (`/$` and `/&`) to `/` (`301`) instead of returning `404`.

#### Scenario: Crawler requests malformed /$ or /& path
- **WHEN** a client or crawler requests `/$` or `/&`
- **THEN** Next.js responds with a permanent (`301`) redirect to `/`
