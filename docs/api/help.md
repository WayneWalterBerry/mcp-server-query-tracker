# Help tasks

## `help:get`

**Evidence:** directly observed on 2026-12-16, anonymously. The site's
client invokes this task when a user opens an element with the `help-icon`
class, using its `data-page` attribute as `page`.

```http
POST /api/?task=help:get HTTP/1.1
Host: querytracker.net
Content-Type: application/json

{"page":"agent-history"}
```

The example page identifier appears on the public
[agent profile page](https://querytracker.net/agent/23405). The request above
worked without first visiting that page and without sending the wrapper's
common fields or `v`.

**Observed response:** HTTP 200, `Content-Type: application/json`. The HTML
content below is abbreviated, not the complete returned string.

```json
{
  "status": "ok",
  "content": "<h3>Profile History</h3>...",
  "retryAttempt": 0,
  "msgCounter": 0
}
```

| Field | Observed meaning |
| --- | --- |
| `status` | `"ok"` for the two tested page identifiers. |
| `content` | HTML fragment; the site's client places it in the help dialog. |
| `retryAttempt` | `0` in all three responses. |
| `msgCounter` | Matched the supplied value, or `0` when omitted. |

The `agents-scam` identifier, also present on that public page, returned an
`"ok"` HTML fragment in an anonymous session. `agent-history` also returned
`"ok"` with `msgCounter: 3`, `retryAttempt: 0`, and `tz: "UTC"`, without a
pre-existing page session. These examples do not establish which identifiers
are valid.

The anonymous agent directory page also contains `data-page` identifiers
`guests-query_method` and `guests-query_status`; these were found in markup,
but their API responses were not tested.

### Missing and unknown pages

Both `{"page":"nonexistent-copilot-research-page"}` and `{}` returned
HTTP 200 and `status: "ok"`, with `retryAttempt: 0` and `msgCounter: 0`.
Their `content` fields contained HTML error messages identifying `HELP002`
for the nonexistent page and `HELP001` for the missing page. Thus neither
HTTP 200 nor `status: "ok"` alone proves that help content was found.

Treat `content` as HTML from an external service, not trusted text; a client
should handle it accordingly.
