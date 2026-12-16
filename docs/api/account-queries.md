# Account and query tasks

The following are **client-derived only**, from the public
[JavaScript bundle](https://querytracker.net/js/main-min.js?v=20260806).
Several were also tested with the account owner's authorization, as noted
below. The table shows fields referenced by the client, not necessarily
complete request or response schemas. Account permissions, errors, and data
types remain incompletely verified.

| Task | Task-specific request fields | Response fields referenced by client | Apparent use |
| --- | --- | --- | --- |
| `filters:fetch` | none | `rows`, `data`; entries in `data` have `name` | Restore saved search filters. |
| `projects:fetch` | none | `status`, `projects`; each project has `projectID`, `title`, `isCurrent` | Fetch projects. |
| `projects:get_one` | `projectID` | `data.title`, `data.genreID`, `data.words` | Populate the project editor. |
| `agency:query_count` | `agencyID` | `count` | Show a user's query count for an agency. |
| `agency:queries` | `agencyID` | `agency`, `xref`, `rows` | Display queries for an agency. |
| `query:fetch` | `queryID` | `status`, `query.replyType`, `query.rejectType` | Populate an agent query status dialog. |
| `queryp:fetch` | `queryID` | `status`, `query.replyType`, `query.rejectType` | Publisher variant of the query status dialog. |
| `notes:fetch` | `queryID`, `mode` | `status`, `note` | Fetch a query note. |
| `reminders:fetch` | `queryID`, `mode` | `status`, `confirmed`, `remindDate`, `remindNote`, `remind`, `remindEmail` | Fetch a reminder. |
| `watch:fetch` | `agentID`, `mode` | `status`, `commentAlert`, `commentEmail`, `updateAlert`, `updateEmail`, `confirmed` | Fetch watch settings. |
| `tags:fetch` | `queryID`, `mode`, or neither | `status`, `tags`, `none`; tag fields include `tagID`, `name`, `icon`, `color`, `set` in different client views | Fetch available tags or tags for a query. |
| `archive:fetch` | `queryID`, `mode` | `status`, `archived` | Fetch archive settings. |

The shared wrapper adds the common fields documented in
[transport.md](transport.md). Some adjacent client tasks mutate user data;
they were not probed and should not be assumed safe merely because the
transport is `POST`.

For several query-related dialogs, client code chooses `mode: "agents"` or
`mode: "pubs"` based on whether the displayed item is a publisher. This does
not establish that those are the only supported values or that every task
interprets them identically.

## Anonymous access probes

On 2026-12-16, each of these separate requests was sent without cookies or
credentials and returned HTTP 200, `Content-Type: application/json`:

| Task | JSON request body | JSON response body |
| --- | --- | --- |
| `projects:fetch` | `{}` | `{"reload":1,"retryAttempt":0,"msgCounter":0}` |
| `filters:fetch` | `{}` | `{"reload":1,"retryAttempt":0,"msgCounter":0}` |
| `agency:query_count` | `{"agencyID":0}` | `{"reload":1,"retryAttempt":0,"msgCounter":0}` |

`0` was used as a sentinel agency ID, not as an identified agency. These
responses indicate that anonymous requests did not receive the requested
data; they do not prove the successful response shape or whether the ID
would be valid after login.

## Authenticated probes

These observations were made on 2026-12-16 with the account owner's
authorization. Each request used the session established as described in
[authentication.md](authentication.md), HTTP `POST`, JSON content type,
and the common fields `retryAttempt: 0`, `msgCounter: 0`, and a `tz` string.
All four returned HTTP 200 with JSON. Actual account values are omitted.

| Task | Task-specific request | Observed top-level response fields | Observed nested fields |
| --- | --- | --- | --- |
| `projects:fetch` | `{}` | `projects`, `status: "ok"`, `retryAttempt`, `msgCounter` | Project entries: `projectID`, `title`, `isCurrent`. |
| `projects:get_one` | `{"projectID": <id>}` | `data`, `status`, `retryAttempt`, `msgCounter` | `data`: `projectID`, `title`, `words`, `genreID`. The ID came from `projects:fetch`. |
| `tags:fetch` | `{}` | `tags`, `status: "ok"`, `retryAttempt`, `msgCounter` | Tag entries: `tagID`, `name`, `desc`, `icon`, `color`. |
| `filters:fetch` | `{}` | `retryAttempt`, `msgCounter` | No `status`, `data`, or `rows` was returned in this observation. |

These are observed shapes for one account and request each, not complete
schemas. In particular, the `filters:fetch` result does not establish
whether the omitted fields indicate no saved filters, a permission
condition, or another behavior.

### Agent-page detail actions

The following authenticated requests used IDs from a row in the account's
own `agents:fetch` query-list response. Each also included the common
`retryAttempt`, `msgCounter`, and `tz` fields. All returned HTTP 200 JSON
with `status: "ok"`, `retryAttempt`, and `msgCounter`, in addition to the
fields below. No personal values are included.

| Task | Task-specific request | Additional top-level response fields |
| --- | --- | --- |
| `query:fetch` | `{"queryID": <id>}` | `query` |
| `notes:fetch` | `{"queryID": <id>, "mode": "agents"}` | `note` |
| `tags:fetch` | `{"queryID": <id>, "mode": "agents"}` | `none`, `tags` |
| `reminders:fetch` | `{"queryID": <id>, "mode": "agents"}` | `remind`, `remindEmail`, `remindDate`, `remindNote`, `confirmed` |
| `archive:fetch` | `{"queryID": <id>, "mode": "agents"}` | `archived` |
| `watch:fetch` | `{"agentID": <id>, "mode": "agents"}` | `commentEmail`, `updateEmail`, `commentAlert`, `updateAlert`, `confirmed` |

The observed `query` object contained `sentType`, `replyType`, `rejectType`,
`autoClose`, `qmID`, `qmAccessCode`, `sent1Type` through `sent4Type`,
`reply1Type` through `reply4Type`, `sentDate`, `replyDate`, `sent1Date`
through `sent4Date`, `reply1Date` through `reply4Date`, and `title`. Treat
query details, notes, and access codes as sensitive. The observed tag objects
contained `tagID`, `name`, `desc`, `icon`, and `color`; the client also
references `set`, which was not present in the observed entry.
