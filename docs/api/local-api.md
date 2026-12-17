# Local agent search API

The TypeScript API is independent of MCP and uses QueryTracker's unofficial,
undocumented web endpoints. It supports read-only agent-directory search only.
Upstream behavior may change and account/subscription restrictions may apply.

## Configuration and running

Use Node.js 24 or later. Run `npm install`, set `QUERYTRACKER_USERNAME` and
`QUERYTRACKER_PASSWORD` in the process environment, then `npm start`. Optionally
set `QUERYTRACKER_API_PORT` (1–65535; default 3000). Do not commit credentials,
cookies or responses. Process environment variables may be visible to local
processes and are inherited by child processes; use a trusted machine and avoid
shell history for secrets.

The server binds `127.0.0.1` only, accepts that IP as the Host header, and
rejects requests with an Origin header. It has no local authentication: any
local process can call it. Do not expose it through a proxy or port forward.
Responses have `Cache-Control: no-store` but contain the full upstream rows,
which can include private query information and QueryManager access codes.
Treat responses as sensitive and never log or share them.

On the first search the API logs in through the HTTPS web form and captures
the current project's ID and cross-project setting from the authenticated
dashboard. Context is retained for that session; restart the service after
changing the active project or account settings. Redirects are rejected, not
followed, so credentials and cookies cannot be sent to a redirect target.
No retry or rate limiter is provided; make small, courteous requests.

## `GET /agents`

| Parameter | Default | Description |
| --- | --- | --- |
| `name` | empty | Agent or agency name; matching semantics are not fully established. Maximum 200 characters. |
| `genre` | none | Numeric QueryTracker genre ID, repeatable up to 10 times. The request uses `genreCond: "ANY"`; only ID `15` (Literary Fiction) was individually sampled, and combined behavior is unverified. |
| `hideClosed` | `false` | `true` or `false`. |
| `page` | `1` | One-based positive integer, up to 999999. |
| `itemsPerPage` | `50` | Positive integer up to 50. Only 10 and 50 were sampled upstream; other sizes are not guaranteed. |

Unknown and duplicate non-genre parameters are rejected. The limits are local
safety bounds, not statements about upstream limits. Filters can be combined,
but combined filter semantics have not been independently established.
Unverified country, query-method and other advanced filters are not exposed.

The response is the full upstream JSON envelope, retaining exact field names,
types, unknown fields, and nulls, including case-distinct `QMID` and `qmID`.
`itemsFound` has been observed as a string, `showing` and `pagesFound` as
numbers. An empty `rows` array may mean no matches or a page beyond the last;
compare counts and page. Returned data is account- and time-dependent.

Errors are `{"error":{"code":"...","message":"..."}}`: 400 invalid input,
403 invalid Host or Origin, 404 unknown route, 405 non-GET, 401 authentication
failure or expired session, 502 upstream HTTP, transport, redirect or response
failure, and 500 internal errors. Upstream HTTP status is included in its safe
error message, never its body. A `reload: 1` response is a session error, not
an empty search; retrying the request initiates a fresh login. Failed login and
multifactor behavior are not fully characterized. No session cookies or raw
upstream errors are logged.

## Tests

- `npm test` runs isolated tests with a mocked upstream.
- `npm run typecheck` checks the TypeScript.
- `npm run test:integration` skips live access by default. To opt in on
  PowerShell, run `$env:QUERYTRACKER_LIVE_TEST='1'; npm run test:integration`.
  Set `QUERYTRACKER_USERNAME` and `QUERYTRACKER_PASSWORD`, or on Windows the
  test reads the current user's DPAPI-protected
  `%USERPROFILE%\.querytracker-research-credential.xml` PSCredential file.
  The file is not copied. The test makes only read requests, requests ten rows
  per page, spaces searches by two seconds, and does not print returned data.
  Live assertions depend on the directory and account remaining suitable.
