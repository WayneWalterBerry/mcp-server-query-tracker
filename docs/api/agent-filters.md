# Agent directory filters and pagination

These observations refer to authenticated `POST /api/?task=agents:fetch`
requests. See [agents-page.md](agents-page.md) for a complete baseline
request and [agent-search-schema.md](agent-search-schema.md) for response
types. Unless noted otherwise, behavior was sampled on 2026-12-16 with one
account and default values for all other filters.

## Filters checked against live responses

The counts below are a point-in-time snapshot, not expected constants.

| Change from baseline | Observed result | Limits |
| --- | --- | --- |
| None: `page: 1`, `itemsPerPage: 50` | 50 rows, `itemsFound: "1905"`, `pagesFound: 39`, `showing: 50`. | Results and counts change over time and can depend on the account. |
| `page: 2` | 50 rows; no agent IDs overlapped the sampled first page. `itemsFound` and `pagesFound` were unchanged. | Does not establish stable ordering during concurrent directory changes. |
| `itemsPerPage: 10` | 10 rows and `pagesFound: 191`, with the same total. | Other page sizes and maximum limits were not tested. |
| `name: "David"` | 42 rows and `itemsFound: "42"`; every returned row contained the term in its name or agency. | Does not establish matching rules, case folding, or escaping. |
| `hideClosed: true` | `itemsFound: "927"`; every returned row had row `status` greater than zero. | Only one page was checked. The client treats positive status as open to queries. |
| `genres: ["15"]` with `genreCond: "ANY"` | `itemsFound: "818"`. | The member page labels genre ID `15` as Literary Fiction. Whether IDs remain stable and combined genre behavior are unverified. |
| `country: "USA"` | Total stayed at `"1905"` and returned rows included non-USA countries. | The request succeeded, but this filter had no observed effect under these conditions. |
| `queryMethodAll: false`, `queryEmail: true` | Total stayed at `"1905"` and returned rows included agents whose email flag was not positive. | The request succeeded, but this filter had no observed effect under these conditions. |

`showing` equaled the returned row count in these samples. The country and
query-method outcomes must not be presented as working filters. Client code
resets several advanced filters for non-Premium users, but this test alone
does not identify whether subscription, parameter format, or another condition
caused the observed behavior.

## Sorting

With `orderBy: "agency"` and `itemsPerPage: 10`, the first ten agent IDs were
identical for `orderAsc: "asc"` and `orderAsc: true`, but differed for
`orderAsc: false`. Surprisingly, `orderAsc: "desc"` also produced the same
first ten IDs as `"asc"`. Prefer the boolean values the client uses for
interactive changes rather than assuming direction strings work; these
comparisons do not establish collation, tie-breaking, or all possible sort
values.

An additional request with `orderBy: "name"` and `orderAsc: true` returned
the same first ten IDs as the default agency sort. It is not yet known
whether `name` is supported, was ignored, or happened to produce the same
results in this sample.

## Empty and invalid requests

- An intentionally unmatched `name` returned HTTP 200, `status: "ok"`,
  `rows: []`, and zero values for `showing`, `itemsFound`, and `pagesFound`.
- An out-of-range `page: 40`, when the unfiltered result had 39 pages,
  returned HTTP 200 and `rows: []`, with the original total and page count
  and `showing: 0`. The server did not clamp the page in this observation.
- An authenticated `agents:fetch` request with body `{}` and no wrapper fields
  returned HTTP 500, `Content-Type: application/json`, and an empty body.
  This does not isolate which missing parameter caused the failure. A client
  must not assume every response is valid JSON or retry malformed requests
  indefinitely.

## Client defaults and likely roles

The following are defaults in `agents-min.js`, not a proven list of
mandatory parameters. The client sends its whole filter object. Meanings
inferred from names and UI are labeled accordingly.

| Fields | Client default | Client-derived role |
| --- | --- | --- |
| `version` | `"20230314"` | Local search-filter version. |
| `name` | `""` | Agent/agency name search. |
| `queryMethodAll` | `true` | No specific query-method selection. |
| `querySnail`, `queryEmail`, `queryForm`, `queryQm` | `false` | Query-method filters. |
| `country` | `"-"` | Country filter; tested `"USA"` had no observed effect. |
| `tag` | `0` | Tag filter. |
| `hasNote`, `hasReminder` | `false` | Include criteria for notes/reminders. |
| `noteSearch`, `reminderSearch` | `""` | Note/reminder text criteria. |
| `reminderDue` | `0` | Reminder criterion; exact meaning unverified. |
| `priority`, `gender` | `0` | Advanced criteria. Client non-Premium reset uses `"0"` strings. |
| `aala`, `twitter`, `watching`, `hasComments`, `hasUpdates` | `0` | Advanced criteria; precise server semantics unverified. |
| `hideClosed`, `hideDnq` | `false` | Hide closed agents / do-not-query entries. |
| `showQueryList` | `false` | Client switches to the user's tracked-query list when true. |
| `status` | `0` | Query-status filter; see enum below. |
| `projectId` | current `user.projectID` | Project context; note the lowercase `d`, unlike response field `projectID`. |
| `itemsPerPage`, `page` | `50`, `1` | Page size and one-based page in tested requests. |
| `viewList` | `0` | View-selection field; values unverified. |
| `genreCond`, `genres` | `"ANY"`, `[]` | Genre combination and selected genre IDs. |
| `orderBy`, `orderAsc` | `"agency"`, `"asc"` | Sort column and direction; later client assignments to `orderAsc` are booleans. |
| `report`, `reportGenre` | `0`, `0` | Report selection/filter; a non-Premium client reset uses `"0"` for `report`. |
| `xrefAll` | initially `false` | Set from `user.xref_all > 0` during page initialization. |

All requests also receive the wrapper's `retryAttempt`, `msgCounter`, and
`tz`; `key` may be present on other pages. Presence in the request does not
prove that a field is required or honored.

## Client-side `SEARCH_STATUS`

The page's bootstrapped JavaScript constants are numeric; API acceptance of
each value and account-tier requirements have not been independently tested.

| Key | Value | Key | Value |
| --- | ---: | --- | ---: |
| `any` | 0 | `not_rejects` | 1 |
| `added` | 2 | `outstanding` | 11 |
| `rejects` | 12 | `closed` | 13 |
| `requests` | 14 | `withdraw` | 15 |
| `offers` | 16 | `auto_tracked` | 17 |
| `outstandingQ` | 18 | `outstandingS` | 19 |
