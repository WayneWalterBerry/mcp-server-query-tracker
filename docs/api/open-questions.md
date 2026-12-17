# Open questions

## Transport and access

- What exact cookies, CSRF protections, or `key` values are required by
  different tasks? Does this vary by account or subscription?
- What are the server's error formats, HTTP status codes, session-expiration
  behavior, rate limits, and caching rules?
- How are `retryAttempt`, `msgCounter`, `tz`, and `v` validated or used
  server-side, beyond the observed `help:get` cases?
- What permission or agreement would QueryTracker require for an integration,
  including automation, retention and redistribution? `robots.txt` disallows
  `/api/` but does not itself grant permission for other paths; see
  [access-and-export.md](access-and-export.md).

## Public directory

- Which public and member-only agent and publisher directory views use API
  tasks? The observed anonymous agent profile and agent directory include
  substantial server-rendered data; see [directory.md](directory.md).
- The member client uses `agents:fetch`; what are its required filters,
  full pagination and sorting behavior, field types outside the sampled rows,
  and access requirements?
- Which `orderBy` values are supported? What are the full collation and
  tie-breaking rules? The first-page `"desc"` string behaved like `"asc"`
  in one comparison, unlike the boolean `false`.
- Why did `country: "USA"` and the email-method filter have no observed effect
  in the sampled account? Are they subscription-gated or differently encoded?
- Are genre IDs stable, and how do `ANY` and other `genreCond` values combine
  multiple selections? The member page labels ID `15` Literary Fiction.
- What are `agents:get_names` result limits and error behaviors? The tested
  anonymous request returned `reload: 1`.
- How are authenticated zero-match searches represented, and which profile
  fields and icon variants occur across the wider directory? An authenticated
  unmatched name returned `rows: []` with zero counts, but the exact zero
  types and other filters remain unverified. A sampled out-of-range anonymous
  HTML page had an empty table, and a nonexistent profile returned an HTML
  not-found message with HTTP 200; see [directory.md](directory.md).

## Help

- Which `page` identifiers are supported? Invalid and missing identifiers
  returned HTML errors inside `status: "ok"` responses; see [help.md](help.md).
- Are any help fragments restricted to signed-in or Premium users?

## Personal queries and projects

- What are the complete response schemas, supported modes, and pagination for
  the client-derived tasks in [account-queries.md](account-queries.md)?
- Which query status, date, and flag string values are valid, and which are
  sentinel values? How do they differ for publisher queries?
- Which tasks require authentication or Premium, and what errors are returned
  when access is not available? Three anonymous account-task probes returned
  `reload: 1`; authenticated probes have begun for a subset of tasks.
- Why did authenticated `filters:fetch` return only the common counter
  fields in the observed account?
- Why did authenticated `agency:query_count` and `agency:queries` return
  only common counter fields for the sampled agency?
- How do agent and publisher query objects differ, and how are status history
  and projects represented? The public UI documents one query list per
  project, but API project switching, cross-project scope, and full historical
  change coverage remain unverified; see
  [implementation-evidence.md](implementation-evidence.md).
- Is the privacy-policy CSV request distinct from the Premium menu export,
  who is eligible, and do either include letters, history, projects, and
  statistics? Neither public source specifies a complete schema; see
  [access-and-export.md](access-and-export.md).
