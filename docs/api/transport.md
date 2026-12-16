# Transport and common fields

## Client-derived request

The public site's `ajaxPost(task, data, callback, loadingTarget)` wrapper sends
a JSON `POST` to:

```text
https://querytracker.net/api/?task=<task>&v=<timestamp>
```

`task` is a colon-separated action such as `help:get`; `v` is
`Date.now()` in milliseconds. The wrapper uses Axios with a timeout of
1,800,000 ms. Tasks share the same URL path; the query string selects the
operation. The effects of omitting `v` or common body fields must not be
assumed for every task.

Before sending, the wrapper adds or updates these fields in the task's JSON
object:

| Field | Client behavior |
| --- | --- |
| `retryAttempt` | Defaults to `0` if absent; incremented after a request error. |
| `msgCounter` | Per-task counter, initially `0`, incremented on subsequent calls. |
| `tz` | Browser time zone from `Intl.DateTimeFormat().resolvedOptions().timeZone`. |
| `key` | Added only when a `[data-cache-buster]` element exists; read from its `data-cache-buster` attribute. Its purpose and requirements are unconfirmed. |

For successful HTTP 200 responses, the wrapper calls the task callback only
when the response's `msgCounter` matches the latest counter for that task.
It also checks `reload == 1` and displays a session-expired dialog. These are
client behaviors, not a complete server-side error specification.

## Observed response

Anonymous `help:get` requests returned HTTP `200` with
`Content-Type: application/json`. Responses included `status`, `content`,
`retryAttempt`, and `msgCounter`; see [help.md](help.md). A minimal request
without `v` or common fields worked **for that task**, and the response
supplied zero for both counters.

Anonymous `projects:fetch`, `filters:fetch`, and `agency:query_count`
requests each returned HTTP 200 with `{"reload":1,"retryAttempt":0,
"msgCounter":0}`. The client treats `reload == 1` as an expired session
and asks the user to log in. These observations do not establish how the
server distinguishes a missing session from an expired one, or describe
other tasks' errors or rate limits.

A separate anonymous request with an unknown task,
`nonexistent:copilot_research`, and body `{}` produced the same HTTP 200
`reload: 1` response. Therefore that response alone does not distinguish an
unknown task from an account task requested without a session.

Source: [main-min.js](https://querytracker.net/js/main-min.js?v=20260806),
`ajaxPost` and `getTZ`.
