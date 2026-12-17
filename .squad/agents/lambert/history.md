# Project Context

- **Project:** mcp-server-query-tracker
- **Purpose:** An MCP server intended to let assistants work with QueryTracker data.
- **Stage:** Early planning; implementation and technology choices are not yet established.
- **Created:** 2026-12-16

## Core Context

Lambert handles research and documentation. Existing research is in `research/`; design documentation is in `docs/`.

## Learnings

### 2026-12-16 — Documentation orientation

- The project is planning-only: no implementation, runtime, license, or active architectural decisions yet. `README.md` proposes a reusable local HTTP/JSON API layer and a thin stdio MCP server; tools and features remain candidates.
- `research/01-api-availability.md` and `research/02-existing-implementations.md` report no discovered official developer API or existing dedicated open-source client/MCP server; this is a time-bound search, not proof none exists. `research/05-recommendations.md` recommends public HTML with caching/rate limits and a local user-exported CSV for personal data before considering live automation; these are recommendations, not decisions.
- `docs/api/README.md` indexes later, dated observations of an undocumented internal JSON API, including owner-authorized account reads. `/api/` is disallowed by the captured `research/site-exploration/robots.txt`; access observations are not permission. Recheck current rules and seek permission where appropriate. `research/04-legal-and-ethical-considerations.md` is risk analysis, not legal advice.
- `docs/api/directory.md` corrects older claims in `research/03-data-model-notes.md` and `research/05-recommendations.md`: sampled anonymous agent profiles and directories contain substantial server-rendered HTML, not merely client-rendered shells. Other routes, pagination, and fields remain incompletely tested.
- For session and API details see `docs/api/authentication.md`, `transport.md`, `agents-page.md`, `agent-filters.md`, `agent-search-schema.md`, `account-queries.md`, and `query-detail-schemas.md`. Responses can contain private notes and QueryManager access codes; preserve case-sensitive `QMID` versus `qmID`, nulls, and string-valued numeric fields. Avoid forwarding secrets on HTTPS-to-HTTP redirects.
- `docs/api/open-questions.md` tracks unresolved permissions, authentication, rate limits, schemas, account tiers, filters and errors. Findings are limited to dated anonymous probes and one authorized account; HTTP 200 is not necessarily success. Some older research and `docs/api/agents-page.md` contain stale statements (including `agency:fetch_note` testing); compare later observations in `docs/api/query-detail-schemas.md`. No external claims were independently reverified during this orientation.

### 2026-12-16 — Public rules, directory and export follow-up

- See `docs/api/access-and-export.md` and `docs/api/directory.md` for sources,
  exact samples, limitations and safe owner-assisted checks. Anonymous page 2,
  an out-of-range empty table and a nonexistent profile were observed; HTTP
  200 is not proof of an existing profile or nonempty results.
- The FAQ specifies a Premium export/print feature but not CSV. The privacy
  policy separately says query data can be sent as CSV on request, without
  defining eligibility or field coverage. Neither establishes a complete
  personal-data export. No new authenticated or restricted requests were made.

### 2026-12-16 — Implementation evidence follow-up

- The user stated special permission to ignore robots.txt; this was not
  independently verified. Four new anonymous read-task probes returned
  `reload: 1`; no authorized session was available for further account
  probes. See `docs/api/implementation-evidence.md` for exact requests,
  previously observed authenticated results, public source checks and
  safe owner-assisted gaps.
- Public help documents one active project and separate project query lists.
  Two further public profiles show that a query method can coexist with a
  closed notice; field absence is not evidence of an empty underlying value.
