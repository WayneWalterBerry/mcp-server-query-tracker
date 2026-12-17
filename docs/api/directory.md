# Public directory: observed HTML routes

On 2026-12-16, anonymous GET requests returned server-rendered HTML for both
of these routes, without a separate API request being needed to see the
listed data in the returned HTML:

| Route | Observed content |
| --- | --- |
| [`/agent/23405`](https://querytracker.net/agent/23405) | Agent name, agency, location, website, query method, genres, and other profile sections. The page says the email address is available to members. |
| [`/agents/search`](https://querytracker.net/agents/search) | Agent directory table with profile links, names, query-method icons, and country flags. It presents sorting and filtering as member features. |
| [`/publishers/search`](https://querytracker.net/publishers/search) | Publisher directory HTML with `/publisher/<id>` profile links and `/publishers/<page>` pagination links. Individual profiles and pagination links were not tested. |

The HTML on these routes is **not** a JSON API response; the observations
do not rule out API-backed or authenticated directory functionality elsewhere.

This corrects the earlier assumption in `research/03-data-model-notes.md`
that public profile pages are mostly empty shells whose profile data is
populated client-side.

## Anonymous agent HTML: follow-up observations

On 2026-12-16, anonymous HTTPS GETs returned HTTP 200 for
[`/agents/search`](https://querytracker.net/agents/search),
[`/agents/2`](https://querytracker.net/agents/2),
[`/agents/25`](https://querytracker.net/agents/25),
[`/agent/23405`](https://querytracker.net/agent/23405), and
[`/agent/999999999`](https://querytracker.net/agent/999999999). These are
point-in-time samples, not a stable schema or guarantee of availability.

- The directory showed “Page 1 of 24”, with links to numbered pages;
  `/agents/2` showed page 2 and different entries, plus first, previous,
  next and last links. The counts and contents can change.
- A directory row contained an `/agent/<numeric-id>` link with combined
  agent and agency name, a query-status icon, a query-method icon, and a
  country flag image with a `title`. One row used
  `span.icon-empty-status`, `div.q-method-icons` containing
  `span.icon-blocked`, and `/images/flags/USA.svg`. The icon meanings and
  exhaustive variants were not independently established. Promotional rows
  also appear in the table; not every table row is an agent.
- The page advertises search, sorting and filtering as member features. No
  anonymous text-search or filter contract was established, and no
  authenticated search was performed in this follow-up.
- `/agents/25`, just beyond the then-displayed last page, returned HTTP 200,
  “Page 25 of 24”, and an empty agent table rather than a 404. This is an
  out-of-range pagination example, **not** a tested zero-match search.
- The sampled profile rendered headings for name and agency, a location,
  website link, query method, genres grouped by fiction and nonfiction,
  known clients, comments, interviews, success stories and profile history.
  The email section says addresses are hidden except to members. The sample
  had explicit “none”/“none found” values in some sections and `-` for last
  update; these are page-specific, not equivalent to a missing profile or
  a general guarantee that a field is empty. The page may include external
  HTTP links; do not assume those are HTTPS.
- The nonexistent sampled agent ID returned HTTP 200 with an “Agent Not
  Found” title and “specified agent was not found” message, rather than a
  404. Do not equate HTTP success with an existing agent.

The [FAQ](https://querytracker.net/help/faq/) says missing or blank member
search results can result from active filters and recommends removing them;
it does not document a machine-readable empty-result representation.
Authenticated zero-result markup, other profiles, page-size guarantees,
publisher pagination and server-side error behavior remain unverified.

### Additional public profiles

Two further anonymous GETs on 2026-12-16 sampled
[`/agent/895`](https://querytracker.net/agent/895) and
[`/agent/17446`](https://querytracker.net/agent/17446); these pages and
their contents can change. Both displayed a “Closed to Unsolicited Queries”
notice, query methods, genre categories and a dated profile update. The
former also displayed a postal address, a QueryManager form link, multiple
known clients and nested genre labels. The latter displayed a social link,
an email address hidden from non-members, and “none found” for known
clients. The first page lacked a visible email field; the second lacked a
visible postal address. Absence of a rendered field does not establish that
the underlying value is empty. A profile can show a query method and a
closed notice simultaneously: do not infer openness solely from a method.
Both pages showed some public comments and a notice that more are available
to members; their text is not reproduced here. No linked query form was
opened. These samples do not establish exhaustive sections or markup.

## Member agent search: client-derived

The authenticated agent search page loads
[`agents-min.js`](https://querytracker.net/agents/agents-min.js). It initializes
the shared filter wrapper with `"agents"`, which causes the wrapper to POST
the current filters to `?task=agents:fetch`. Its response handler reads
`itemsFound`, `pagesFound`, `showing`, and `rows`; each row is rendered as an
agent or query-list entry. Authenticated requests and response fields are
documented in [agents-page.md](agents-page.md).

The client initializes filters including `name`, `queryMethodAll`,
`querySnail`, `queryEmail`, `queryForm`, `queryQm`, `country`, `tag`,
`hasNote`, `noteSearch`, `hasReminder`, `reminderSearch`, `reminderDue`,
`priority`, `gender`, `aala`, `twitter`, `watching`, `hasComments`,
`hasUpdates`, `hideClosed`, `hideDnq`, `showQueryList`, `status`, `projectId`,
`itemsPerPage`, `viewList`, `page`, `genreCond`, `genres`, `orderBy`,
`orderAsc`, `report`, `reportGenre`, and `xrefAll`. These names and defaults
are client-derived, not a confirmed server contract; some controls are
restricted by subscription level.

## Redirect caution

Anonymous `HEAD` requests to the HTTPS URLs `/agents/updates` and `/clients`
returned HTTP 301 with `Location` pointing to the same host's **HTTP** URL
with a trailing slash. The redirects were not followed. Callers should not
automatically forward cookies or other sensitive information across an HTTPS
to HTTP downgrade. Direct `HEAD` requests to `/agents/updates/` and
`/clients/` over HTTPS each returned HTTP 200; their page bodies were not
examined in this investigation.
