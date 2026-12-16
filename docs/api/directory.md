# Public directory: observed HTML routes

On 2026-12-16, anonymous GET requests returned server-rendered HTML for both
of these routes, without a separate API request being needed to see the
listed data in the returned HTML:

| Route | Observed content |
| --- | --- |
| [`/agent/23405`](https://querytracker.net/agent/23405) | Agent name, agency, location, website, query method, genres, and other profile sections. The page says the email address is available to members. |
| [`/agents/search`](https://querytracker.net/agents/search) | Agent directory table with profile links, names, query-method icons, and country flags. It presents sorting and filtering as member features. |
| [`/publishers/search`](https://querytracker.net/publishers/search) | Publisher directory HTML with `/publisher/<id>` profile links and `/publishers/<page>` pagination links. Individual profiles and pagination links were not tested. |

The anonymous directory page included links shaped `/agents/2`, `/agents/3`,
and so on for pagination. Those linked pages were not independently tested
in this investigation. The HTML on these two routes is **not** a JSON API
response; the observations do not rule out API-backed or authenticated
directory functionality elsewhere.

This corrects the earlier assumption in `research/03-data-model-notes.md`
that public profile pages are mostly empty shells whose profile data is
populated client-side.

## Member agent search: client-derived

The authenticated agent search page loads
[`agents-min.js`](https://querytracker.net/agents/agents-min.js). It initializes
the shared filter wrapper with `"agents"`, which causes the wrapper to POST
the current filters to `?task=agents:fetch`. Its response handler reads
`itemsFound`, `pagesFound`, `showing`, and `rows`; each row is rendered as an
agent or query-list entry. Authenticated requests and response fields are
documented in [agents-page.md](agents-page.md).

The client initializes filters including `name`, `queryMethodAll`,
`querySnail`, `queryEmail`, `queryForm`, `queryQm`, `country`, `tag`,
`hasNote`, `noteSearch`, `hasReminder`, `reminderSearch`, `reminderDue`,
`priority`, `gender`, `aala`, `twitter`, `watching`, `hasComments`,
`hasUpdates`, `hideClosed`, `hideDnq`, `showQueryList`, `status`, `projectId`,
`itemsPerPage`, `viewList`, `page`, `genreCond`, `genres`, `orderBy`,
`orderAsc`, `report`, `reportGenre`, and `xrefAll`. These names and defaults
are client-derived, not a confirmed server contract; some controls are
restricted by subscription level.

## Redirect caution

Anonymous `HEAD` requests to the HTTPS URLs `/agents/updates` and `/clients`
returned HTTP 301 with `Location` pointing to the same host's **HTTP** URL
with a trailing slash. The redirects were not followed. Callers should not
automatically forward cookies or other sensitive information across an HTTPS
to HTTP downgrade. Direct `HEAD` requests to `/agents/updates/` and
`/clients/` over HTTPS each returned HTTP 200; their page bodies were not
examined in this investigation.
