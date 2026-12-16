# `agents:fetch` response schema observations

This is a descriptive schema, not a published contract. It combines two
authenticated directory pages (100 rows total) and a small set of the account
owner's tracked-query rows, sampled on 2026-12-16. The same keys appeared in
every sampled row. Do not treat this sample as proof that keys are always
present or that other accounts, reports, or upstream versions use the same
types. See [agents-page.md](agents-page.md) for the request.

## Response envelope

| Key | Observed JSON type | Meaning or use |
| --- | --- | --- |
| `status` | string | `"ok"` in the successful samples. |
| `showing` | number | Used by the client pagination UI; precise meaning for every page is unverified. |
| `itemsFound` | string | Total-match field used by the client. A decimal-looking count is returned as a **string**, not a JSON number. |
| `pagesFound` | number | Page count used by the client. |
| `rows` | array of objects | Agent/query rows described below. |
| `retryAttempt`, `msgCounter` | number | Shared wrapper fields; see [transport.md](transport.md). |

This **schematic example** preserves observed types but replaces results and
account-related values. It is not a recorded response:

```json
{
  "showing": 1,
  "rows": [
    {
      "name": "<redacted>",
      "agency": "<redacted>",
      "agentID": "<id>",
      "agencyID": "<id>",
      "queryID": null,
      "QMID": "<id-or-flag>",
      "qmID": null,
      "qmAccessCode": null,
      "status": "<string>",
      "submitQM": 0,
      "qstatus": {"icon": "<class>", "title": "<label>"}
    }
  ],
  "itemsFound": "<decimal-string>",
  "pagesFound": 1,
  "status": "ok",
  "retryAttempt": 0,
  "msgCounter": 0
}
```

The row is intentionally abbreviated. In particular, do not infer that a
response has no other fields from the example.

## Row fields and sampled types

`S` means JSON string, `N` null, `#` number, and `O` object. The first type
column describes the 100 directory rows; the second describes the sampled
tracked-query rows. A single observed type is not a non-null guarantee.
Names below describe the exact JSON spelling; the API mixes casing.

| Fields | Directory | Query list | Notes |
| --- | --- | --- | --- |
| `name`, `agency`, `agentID`, `agencyID`, `country`, `status`, `privateID`, `QMID` | S | S | Agent/agency fields and flags; row `status` is separate from envelope `status`. |
| `movedTo` | S or N | S or N | Exact semantics unverified. |
| `projectID`, `queryID` | N | S | IDs associated with the tracked query in sampled query-list rows. |
| `sentType`, `replyType`, `sub1SentType`–`sub4SentType`, `sub1ReplyType`–`sub4ReplyType` | N | S | Query/submission status codes. See [status-enums.md](status-enums.md). |
| `lastReply` | S or N | S | Date or value format not yet established. |
| `disregard`, `lastActivity`, `archived`, `priority`, `remind`, `age` | N | S | Account-specific query fields; exact interpretation and sentinel values need confirmation. |
| `qmID`, `qmAccessCode` | N | S | QueryManager-related; treat access codes as secrets. |
| `note` | N | N | A non-null note may occur in other rows; not observed here. |
| `submitMail`, `submitEmail`, `submitForm` | S | S | Query-method flags; accepted values and sentinel meanings unverified. |
| `submitQM` | # | # | QueryManager method indicator; unlike the preceding flags, numeric in these samples. |
| `tag1`–`tag8` | N | S | Tag identifiers or placeholders. |
| `tagName1`–`tagName8`, `tagIcon1`–`tagIcon8`, `tagColor1`–`tagColor8` | N | N | May be populated when a row has a tag; not demonstrated in this sample. |
| `watching`, `hasComments`, `hasUpdateComments` | S | S | Client treats values as flags. |
| `sentCount`, `posCount`, `rejectCount`, `closedCount`, `subSentCount`, `subPosCount`, `subRejectCount`, `subClosedCount` | S | S | Counts are strings in these samples, not JSON numbers. |
| `posReplyTime`, `negReplyTime`, `subPosReplyTime`, `subNegReplyTime`, `subLastReply`, `lastRequest` | S or N | S or N | Statistics/timing fields; their units and treatment of missing data are unverified. |
| `sage`, `ageString` | S | S | Client uses `ageString` as display text; `sage` meaning unverified. |
| `qstatus` | O | O | Contains `icon` and `title` in the sampled row. |

`QMID` and `qmID` are **different keys**. Case-insensitive JSON
deserializers can reject or overwrite them. Also preserve `null` separately
from empty strings and string `"0"` until the semantics are established.

## Interpretation limits

- The default directory sample happened not to include a tracked query, so
  its account-specific values were null. This does not imply directory mode
  always returns null for those fields.
- The client uses numeric comparisons for several string-valued fields.
  Do not assume a boolean JSON type or silently normalize values without
  retaining the original.
- `qstatus.icon` is presentation-oriented CSS-class data; `qstatus.title`
  is display text. Neither is confirmed as a stable status identifier.
- Dates, counts, response-time units, sorting, report-specific rows, and
  Premium-only fields require further samples.
