# Implementation evidence and remaining checks

Research date: 2026-12-16. This is a handoff, not an upstream contract.
The user stated they have special permission to ignore robots.txt; that
claim was not independently verified. Do not infer access to another
person's account, permission to bypass authentication, or permission to
redistribute data. See [access-and-export.md](access-and-export.md).

## What the evidence supports

The following authenticated observations were recorded earlier on this date
with one authorized owner's account; they were **not repeated** in this
follow-up, where no already-authorized session was available.

| Question | Existing real observation and limits |
| --- | --- |
| Request shape | `POST /api/?task=agents:fetch`, JSON, with a complete baseline and common fields in [agents-page.md](agents-page.md). `projectId` is the current project's ID, while row key `projectID` has different casing. Required fields have not been isolated. |
| Pagination | With `page: 1` then `2` and `itemsPerPage: 50`, each page had 50 rows and no overlapping IDs in that sample. `itemsPerPage: 10` changed page count. Counts, sort order and page boundaries can change; see [agent-filters.md](agent-filters.md). |
| No match vs beyond last | A deliberately unmatched `name` gave HTTP 200, `status: "ok"`, `rows: []`, and zero `showing`, `itemsFound` and `pagesFound`. An out-of-range page gave `rows: []`, `showing: 0`, but retained the nonzero total and page count. Exact JSON types of zero counts were not recorded. |
| Name search | `name: "David"` returned 42 rows, all matching in agent name or agency in that sample. This does not prove complete matching rules, exact-vs-substring semantics, case folding, or escaping. `agents:get_names` takes `search` and returns a `data` array of strings including HTML fragments; an unmatched autocomplete returned an empty array. See [agents-page.md](agents-page.md). |
| Query list and project | Changing `showQueryList` between `false` and `true` produced separate successful responses with the same envelope. Query-list rows in the sample had string `projectID` and `queryID`; directory rows sampled had null values. These do not prove all rows follow that pattern or test changing project, `xrefAll`, or all filters. |
| Query and project detail | `query:fetch` with the owner's `{"queryID":"<own-id>"}` returned a `query` object; `projects:fetch` with `{}` returned `projects`. Observed fields and types are in [query-detail-schemas.md](query-detail-schemas.md). The common wrapper was also supplied. A query ID was taken from the owner's list and a project ID from the owner's projects. |
| Error evidence | An authenticated empty `agents:fetch` body returned HTTP 500 and an empty body, with JSON content type. It does not identify which missing field caused the error. A counter-only response for some other tasks is **not** known to mean an empty successful result. See [agent-filters.md](agent-filters.md) and [query-detail-schemas.md](query-detail-schemas.md). |

`itemsFound` was a **string** in a nonempty result while `showing` and
`pagesFound` were numbers. Row keys `QMID` and `qmID` are case-sensitive
and distinct. QueryManager access codes, notes, titles and all account
rows must be treated as sensitive. Preserve nulls and raw status codes;
do not treat display icon text as a stable status enum. See
[agent-search-schema.md](agent-search-schema.md) and
[status-enums.md](status-enums.md).

## Public documentation of scope and status

The public [query-list guide](https://querytracker.net/help/query_list/)
describes the query list as agents one wants to query or has already queried;
the “Show My Query List” UI shows the active project's list, while the
full-list UI returns to the directory. The [project guide](https://querytracker.net/help/projects/)
says each project has a separate query list, only one is active at a time,
and standard accounts have one project while Premium accounts can have up
to 20. These are documented UI semantics, not proof that arbitrary
`projectId` values or `xrefAll` are honored by the API.

The [tracking guide](https://querytracker.net/help/tracking/) says the query
status window records how and when a query was sent and then its reply. The
observed `query:fetch` object has initial and numbered submission/reply
status and date fields, not a confirmed complete chronological history.
Date format, timezone, unset sentinels, ordering, and whether changes are
preserved beyond the current fields remain unknown. The
[advanced-search guide](https://querytracker.net/help/advanced/) describes
advanced search as Premium and says multiple criteria can yield blank
results; that does not prove every corresponding API parameter or exact
encoding works.

## New anonymous API checks

No signed-in session was available to this researcher. On 2026-12-16 four
anonymous HTTPS JSON POSTs, without cookies, were made to the read tasks
below. Each returned HTTP 200, `application/json`, and exactly:

```json
{"reload":1,"retryAttempt":0,"msgCounter":0}
```

| Task | Body supplied |
| --- | --- |
| `agents:fetch` | The [documented baseline](agents-page.md) with `projectId: 0` as an anonymous sentinel, and `tz: "UTC"`; other fields including `retryAttempt: 0` and `msgCounter: 0` unchanged. The sentinel is not a real project ID. |
| `agents:get_names` | `{"search":"David","retryAttempt":0,"msgCounter":0,"tz":"UTC"}` |
| `query:fetch` | `{"queryID":0,"retryAttempt":0,"msgCounter":0,"tz":"UTC"}`; zero is a sentinel, not an identified query. |
| `projects:fetch` | `{"retryAttempt":0,"msgCounter":0,"tz":"UTC"}` |

The site's client treats `reload: 1` as a session-expired signal; these
responses are not successful empty results and do not validate the sentinel
IDs or prove behavior after login. The previously
documented unknown task also returned `reload: 1`, so this envelope does not
distinguish unknown task from missing session. No login, mutation, cookie
reuse, other users' data, or restricted-account bypass was attempted.
Requests were spaced by two seconds, redirects were disabled, and only
envelope metadata was retained. Public GET checks in this follow-up were
`/agent/895`, `/agent/17446`, `/help/tracking/`, `/help/projects/`,
`/help/query_list/`, and `/help/advanced/`; see [directory.md](directory.md).

## Owner-assisted checks, if desired

The owner may inspect their own existing signed-in session locally. Do not
send credentials, cookies, tokens, access codes, query text, agent names
linked to their queries, private notes, titles, raw responses, or HAR files.
No new or modified query, project, preference, or saved filter is required.

1. In browser developer tools, observe the existing Agents page's read
   requests while displaying the full directory, page 2, a name already
   known to match, and a deliberately impossible name. For each, report
   sanitized request parameter names/types, changed filters, HTTP status,
   envelope keys/types, counts, and row **field names/types only**. Check
   zero-result count types and any naturally encountered errors. Do not
   deliberately use malformed IDs or request someone else's data.
2. Observe “Show My Query List” in the active project and, **only if an
   existing second project is already available**, compare the displayed
   counts and `projectId`/`xrefAll` behavior using the normal read view.
   Do not create or change projects for this check. Report only whether
   project IDs match locally, not the IDs or query results.
3. If an existing own query is available, open its status dialog and inspect
   the corresponding read response locally. Report field names, JSON types,
   redacted date *formats* and sentinel representations, and whether
   numbered fields correspond to the visible submission/reply stages. Do
   not share actual dates, statuses tied to identifiable agents, or titles;
   this cannot establish a full historical audit log. Compare only what
   already exists; do not modify it.
4. Inspect the existing project list locally and report `projects:fetch`
   field names/types and the observed meaning of `isCurrent`; compare
   redacted examples only. Test a naturally encountered expiry or error
   only if it arises; never trigger one by disrupting the account.

These checks remain account-, subscription- and time-specific. They cannot
establish undocumented permissions or the complete server contract.
