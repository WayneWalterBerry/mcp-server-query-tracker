# `/agents/` member page APIs

On 2026-12-16, an authenticated `GET https://querytracker.net/agents/`
returned a page loading `/js/main-min.js` and `agents-min.js`. Its primary
directory and query-list request is `agents:fetch`; the name autocomplete uses
`agents:get_names`. Authentication was established using the web session in
[authentication.md](authentication.md). Observations below are from one
account and do not establish all subscription-level behavior.

## First MCP capability: search and filter agents

The first planned MCP capability is to search and filter the agent directory
shown on the Literary Agents page. The MCP capability is not implemented yet;
the [standalone local API](local-api.md) supports agent search. The page uses
the authenticated read task `POST /api/?task=agents:fetch`; the task uses POST
to retrieve results, not to save a search.

| Page control | Request fields | Evidence and limits |
| --- | --- | --- |
| Search by agent or agency name | `name` | An authenticated name search returned matching names or agencies in one sample. Matching rules are not fully established. |
| Search by genre | `genres`, `genreCond` | `genres: ["15"]` with `genreCond: "ANY"` changed the result count. Other IDs and combined-genre semantics remain unverified. |
| Hide closed agents | `hideClosed` | `true` changed the result count; the sampled page contained only rows with a positive agent `status`. |
| Hide Do-Not-Queries | `hideDnq` | The client supplies this boolean; its filtering effect has not been independently verified. |
| Full agent list / My Query List | `showQueryList` | Both values returned result envelopes; project and cross-project scope are not fully verified. |
| Page and items per page | `page`, `itemsPerPage` | Pages 1 and 2 and page sizes 10 and 50 were observed. Maximums and stable ordering are unknown. |
| Sorting | `orderBy`, `orderAsc` | Agency sort was sampled; boolean direction values differed. Supported columns and other sorting behavior remain unverified. |
| Advanced search, saved filters, status and data view | Various fields in the baseline below | The screenshot shows starred controls unavailable for that account; support and subscription requirements are not established for all controls. |

Start with the complete baseline below and change only the relevant fields.
For example, to request the first page of agents matching a name and a genre
while hiding closed agents, change the baseline values to:

```json
{
  "name": "David",
  "genres": ["15"],
  "genreCond": "ANY",
  "hideClosed": true,
  "page": 1,
  "itemsPerPage": 50
}
```

This is a **partial override**, not a complete request body. These individual
filters were sampled separately; their combination has not been verified.
Use the authenticated user's current `projectId` in the full request, and
reset `page` when changing filters. Do not assume every client-supplied filter
is honored: country and email-method filters had no observed effect in one
account. See [agent-filters.md](agent-filters.md) for tested behavior.

Successful observations returned `rows`, `showing`, `itemsFound`,
`pagesFound`, and `status`. An empty result and an out-of-range page can both
have `rows: []`; check counts and page metadata. HTTP 200 with `reload: 1`
is not a successful empty search. Results may contain private query data and
case-distinct `QMID` and `qmID` fields. See
[transport.md](transport.md) and [agent-search-schema.md](agent-search-schema.md).

## `agents:fetch`

**Observed:** HTTP `POST /api/?task=agents:fetch` with JSON. These are the
client's initial filters, plus the shared wrapper fields. `projectId` must
be supplied from the current authenticated user's page or another verified
source; the placeholder is not a literal value. The client can restore
different filters from browser local storage.

```json
{
  "version": "20230314",
  "name": "",
  "queryMethodAll": true,
  "querySnail": false,
  "queryEmail": false,
  "queryForm": false,
  "queryQm": false,
  "country": "-",
  "tag": 0,
  "hasNote": false,
  "noteSearch": "",
  "hasReminder": false,
  "reminderSearch": "",
  "reminderDue": 0,
  "priority": 0,
  "gender": 0,
  "aala": 0,
  "twitter": 0,
  "watching": 0,
  "hasComments": 0,
  "hasUpdates": 0,
  "hideClosed": false,
  "hideDnq": false,
  "showQueryList": false,
  "status": 0,
  "projectId": "<current project ID>",
  "itemsPerPage": 50,
  "viewList": 0,
  "page": 1,
  "genreCond": "ANY",
  "genres": [],
  "orderBy": "agency",
  "orderAsc": "asc",
  "report": 0,
  "reportGenre": 0,
  "xrefAll": false,
  "retryAttempt": 0,
  "msgCounter": 0,
  "tz": "America/Los_Angeles"
}
```

The site sets `projectId` from the signed-in user and `xrefAll` from the
user's cross-project setting. For a non-Premium user, its reset code also
uses the string `"0"` for `priority`, `gender`, and `report`; the observed
requests followed the client behavior for the account used. The required
fields and all accepted filter values are not yet established.

Two requests differing in `showQueryList` (`false` and `true`) returned
HTTP 200 and `application/json`, with these top-level keys:
`showing`, `rows`, `itemsFound`, `pagesFound`, `status`, `retryAttempt`,
and `msgCounter`. In both responses, `rows` was an array of objects. The
page uses `itemsFound` and `pagesFound` to display pagination, and treats
the requested page as the last when `page >= pagesFound`.

With the same default filters and `itemsPerPage: 50`, separately requesting
pages `1` and `2` returned 50 rows each and different first agent IDs. A
request with `name: "David"` and `page: 1` returned 42 rows for this account.
These counts are time- and account-dependent; they are not limits or
guarantees. Client code resets `page` to `1` when most filters change. Its
initial `orderAsc` value is the string `"asc"`; subsequent sorting logic
assigns booleans. In a first-page comparison, `"asc"` matched `true`, while
`false` differed; surprisingly, `"desc"` also matched `"asc"`. See
[agent-filters.md](agent-filters.md) for the limits of this observation.

For the first default-directory response, `showing`, `pagesFound`,
`retryAttempt`, and `msgCounter` were JSON numbers; `itemsFound` was a
**string**, and `status` was a string. In its first row, `agentID`,
`agencyID`, `name`, `agency`, `country`, `status`, `submitMail`,
`submitEmail`, `submitForm`, and `QMID` were strings; `submitQM` was a number,
`qstatus` was an object, and `queryID`, `qmID`, and `qmAccessCode` were null.
These are observations of one row, not guarantees for other rows.

Observed row fields, grouped for readability (the groupings are descriptive,
not nested JSON):

| Group | Fields |
| --- | --- |
| Agent and agency | `name`, `agency`, `agentID`, `agencyID`, `country`, `status`, `privateID`, `movedTo`, `submitMail`, `submitEmail`, `submitForm`, `submitQM` |
| Query and project | `projectID`, `queryID`, `sentType`, `replyType`, `sub1SentType` through `sub4SentType`, `sub1ReplyType` through `sub4ReplyType`, `lastReply`, `disregard`, `lastActivity`, `archived`, `priority`, `note`, `remind`, `watching`, `age`, `sage`, `ageString`, `qstatus` |
| QueryManager | `QMID`, `qmID`, `qmAccessCode` |
| Tags | `tag1` through `tag8`, `tagName1` through `tagName8`, `tagIcon1` through `tagIcon8`, `tagColor1` through `tagColor8` |
| Statistics and updates | `sentCount`, `posCount`, `rejectCount`, `closedCount`, `posReplyTime`, `negReplyTime`, `subSentCount`, `subPosCount`, `subRejectCount`, `subClosedCount`, `subPosReplyTime`, `subNegReplyTime`, `subLastReply`, `lastRequest`, `hasComments`, `hasUpdateComments` |

Observed `qstatus` object keys: `icon`, `title`. Field meanings, types,
nullability, and completeness may vary with the account, selected report,
and row. `status` on a row is distinct from the top-level response `status`.
The presence of personal-query and QueryManager-related fields means responses
must be treated as sensitive, even for directory results; no actual values
are recorded here.

For a field-by-field comparison across 100 directory rows and sampled
tracked-query rows, see [agent-search-schema.md](agent-search-schema.md).
See [agent-filters.md](agent-filters.md) for tested filter behavior,
including filters that had no effect in the sampled account.

**Parser caution:** the observed JSON includes both `QMID` and `qmID` in
the same row. Parsers or data structures that treat keys case-insensitively
may fail or conflate them. PowerShell's `ConvertFrom-Json -AsHashtable`
successfully parsed the response; ordinary `ConvertFrom-Json` failed on it.

## `agents:get_names`

The page assigns `data-source="agents:get_names"` to its name autocomplete.
The shared autocomplete sends a request after at least two characters and a
200 ms debounce. An authenticated probe used:

```http
POST /api/?task=agents:get_names HTTP/1.1
Content-Type: application/json

{"search":"David","retryAttempt":0,"msgCounter":0,"tz":"America/Los_Angeles"}
```

The observed response was HTTP 200 JSON with keys `data`, `status`,
`retryAttempt`, and `msgCounter`; `status` was `"ok"`. `data` was an array
of strings, and the first observed string was an HTML fragment. The client
joins the entries as HTML. Treat that HTML as untrusted. A separate anonymous
request with the same `search` value and no common fields returned HTTP 200
JSON with `reload: 1`, `retryAttempt: 0`, and `msgCounter: 0`, rather than
results. An authenticated search for an intentionally unmatched term returned
HTTP 200, `status: "ok"`, and `data: []`. Result limits and other error
behavior remain unverified.

## Related actions

The page also invokes shared account and query tasks for tags, notes,
reminders, watch settings, status, archiving, and projects. See
[account-queries.md](account-queries.md) for authenticated response shapes.
More detailed field types are in [query-detail-schemas.md](query-detail-schemas.md).
The observed query-detail ID was obtained from an `agents:fetch` row in the
user's own query list. Some adjacent tasks change account data; a task name
or HTTP method alone does not imply it is safe to call.

### Client-derived write actions (not tested)

The shared page client contains these mutating calls. The table records
task-specific fields only; the wrapper also adds its common fields. These
were **not invoked** and successful responses, validation, and permissions
are unknown.

| Task | Client-supplied fields | Apparent action |
| --- | --- | --- |
| `notes:save` | `queryID`, `mode`, `note` | Save a query note. |
| `priorities:save` | `queryID`, `mode`, `priority` | Set priority. |
| `reminders:save` | `queryID`, `mode`, `remind`, `remindNote`, `remindDate`, `remindEmail` | Set a reminder. |
| `watch:save` | `agentID`, `mode`, `commentAlert`, `commentEmail`, `updateAlert`, `updateEmail` | Set watch options. |
| `tags:save` | `queryID`, `mode`, `tags` | Assign tags. |
| `archive:save` | `queryID`, `mode`, `archived` | Change archive state. |
| `agency:save_note` | `agencyID`, `note` | Save an agency note. |
| `projects:move` | `queryID`, `projectID`, `agentID`, `mode` | Move a query to a project. |
| `query:add` | `agentID`, `projectID` | Add an agent to a query list. |
| `query:remove` | `queryID` | Remove a query; the UI warns that its data will be deleted. |
| `query:dnq` | `queryID` or `agentID` | Move an existing query, or add an agent, to the do-not-query list. |
| `filters:save` | `name`, `filters`, `overwrite` | Save a named search; the client serializes `filters` as JSON text. |
| `filters:delete` | `name` | Delete a saved search. |

The same client also calls `agency:fetch_note` with `agencyID` and reads
`status` and `note`; it was later tested for one authorized account, as
documented in [query-detail-schemas.md](query-detail-schemas.md).

The client also invokes `query:save` with `queryID`, `rejectType`,
`sentType`, `sent1Type` through `sent4Type`, `replyType`, `reply1Type` through
`reply4Type`, `sentDate`, `sent1Date` through `sent4Date`, `replyDate`,
`reply1Date` through `reply4Date`, and `autoClose`. Its callback reads
`qstatus` and `ageString`. This status update was not invoked. Corresponding
publisher actions use `queryp:` rather than `query:` in the shared client.
