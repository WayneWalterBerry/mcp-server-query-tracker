# QueryTracker internal API research

This directory records observations of QueryTracker's undocumented, unofficial
API. It is not an upstream contract: behavior may change without notice.
Observations were made on 2026-12-16 against the public site and the
`20260806` client bundle.

**Access caveat:** QueryTracker's [robots.txt](https://querytracker.net/robots.txt)
disallows `/api/` for all crawlers. This is not permission to use the API;
check the site's current rules and obtain permission where appropriate before
building or running an integration. Research used low-volume anonymous and
account-owner-authorized read-only requests. Account data and credentials are
not included in these documents.

## Documents

- [Local API](local-api.md): setup, HTTP contract, and tests for the standalone
  read-only search implementation.
- [Transport and common fields](transport.md): the client-side request wrapper
  and observed response behavior.
- [Authentication](authentication.md): observed web login and session flow.
- [Help](help.md): the anonymously tested `help:get` task.
- [Public directory](directory.md): observed HTML routes and access limits.
- [Access rules and export](access-and-export.md): public policy observations,
  CSV/export distinctions, and remaining permission and coverage questions.
- [Implementation evidence](implementation-evidence.md): prioritized
  observed behavior, anonymous access checks, and safe owner-assisted gaps.
- [`/agents/` member page APIs](agents-page.md): search payload, response
  fields, and autocomplete.
- [Agent search schema](agent-search-schema.md): observed row types and
  nullability across directory and tracked-query samples.
- [Agent filters](agent-filters.md): tested filters, pagination, defaults,
  and important observed no-ops.
- [Query detail schemas](query-detail-schemas.md): authenticated read
  response types and sanitized examples.
- [Status enums](status-enums.md): client-side numeric status constants.
- [Account and query tasks](account-queries.md): client-derived task shapes
  and anonymous and authenticated probes.
- [Open questions](open-questions.md): unresolved behavior and research gaps.

Evidence labels used here:

- **Observed** means a request and response were directly captured.
- **Client-derived** means the site's public JavaScript contains the behavior;
  it does not establish that a task is available to anonymous callers or that
  the shown fields are complete.

Sources: [public client bundle](https://querytracker.net/js/main-min.js?v=20260806),
[example agent page](https://querytracker.net/agent/23405), and the API
responses described in the individual documents.
