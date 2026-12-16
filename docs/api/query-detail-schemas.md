# Query and account detail response schemas

These shapes were observed on 2026-12-16 in one authorized account, using
the owner's own IDs obtained from `agents:fetch` or `projects:fetch`. All
examples below are **schematic**: sensitive values have been replaced, and
literal placeholders are not valid IDs or real account data. Additional
fields, different types, and other outcomes may occur.

All tasks use `POST /api/?task=<task>` and JSON; see
[transport.md](transport.md). Successful observations returned HTTP 200,
`status: "ok"`, and numeric `retryAttempt` and `msgCounter`.

## `query:fetch`

Request body, excluding wrapper fields: `{"queryID": "<query-id>"}`.
The response contains a `query` object:

| `query` fields | Observed type | Notes |
| --- | --- | --- |
| `sentType`, `replyType`, `rejectType` | string | Initial query status codes. |
| `sent1Type`–`sent4Type`, `reply1Type`–`reply4Type` | string | Subsequent submission status codes. |
| `autoClose` | number | Precise values and semantics unverified. |
| `qmID`, `qmAccessCode` | string | QueryManager-related; `qmAccessCode` is sensitive. |
| `sentDate`, `replyDate` | string | Date formats and empty/sentinel representations unverified. |
| `sent1Date`–`sent4Date`, `reply1Date`–`reply4Date` | null in sample | Other queries may have strings or other values. |
| `title` | string | User content; do not log without consent. |

For example, the following is an abbreviated shape, not a complete response:

```json
{
  "query": {
    "sentType": "<code-as-string>",
    "replyType": "<code-as-string>",
    "rejectType": "<code-as-string>",
    "autoClose": 0,
    "qmID": "<redacted>",
    "qmAccessCode": "<redacted>",
    "sentDate": "<redacted>",
    "sent1Date": null,
    "title": "<redacted>"
  },
  "status": "ok",
  "retryAttempt": 0,
  "msgCounter": 0
}
```

`queryp:fetch` is the client-derived publisher equivalent; it has not been
directly tested.

## Notes, reminders, archive, and watch

Each tested request included `mode: "agents"` and the common wrapper fields.
`watch:fetch` uses `agentID`; the others use `queryID`.

| Task | Additional observed response fields and types | Notes |
| --- | --- | --- |
| `notes:fetch` | `note`: string | Note content is private. |
| `reminders:fetch` | `remind`: string; `remindEmail`: number; `remindDate`: null; `remindNote`: null; `confirmed`: string | Null reminder fields describe this sample only. |
| `archive:fetch` | `archived`: string | The client compares it with `1`; accepted values are unverified. |
| `watch:fetch` | `commentEmail`, `updateEmail`, `commentAlert`, `updateAlert`: numbers; `confirmed`: string | Client treats these as flags. |

For example, a reminder request has the shape:

```json
{
  "queryID": "<query-id>",
  "mode": "agents",
  "retryAttempt": 0,
  "msgCounter": 0,
  "tz": "America/Los_Angeles"
}
```

## Projects and tags

| Task | Task-specific request | Observed additional response |
| --- | --- | --- |
| `projects:fetch` | `{}` | `projects`: array of objects with string `projectID`, `title`, and `isCurrent`. |
| `projects:get_one` | `{"projectID": "<project-id>"}` | `data`: object with string `projectID`, `title`, `words`, and `genreID`. |
| `tags:fetch` | `{}` | `tags`: array of objects with string `tagID`, `name`, `desc`, `icon`, and `color`. |
| `tags:fetch` | `{"queryID": "<query-id>", "mode": "agents"}` | `none`: number and `tags`: array with the same observed fields. |

The two sampled tag entries did not include `set`, although the client
references it. This does not prove that `set` is never returned.

## Agency and saved-filter observations

For an agency ID taken from the user's query list, `agency:fetch_note`
returned the normal success envelope plus `note` as a string.
`agency:query_count` and `agency:queries` returned only `retryAttempt` and
`msgCounter`, with no `status`, data, or `reload` field. Authenticated
`filters:fetch` likewise returned only the two counters. The reasons for
these responses are unknown; account tier, inputs, and other conditions
have not been isolated. Do not interpret them as successful empty results.
