# API Availability Investigation

**Question:** Does querytracker.net offer an official, documented API for third-party developers?

**Answer:** No. No official public API, API documentation, developer portal, or partner program could be found.

## What was checked

| Check | Result |
| --- | --- |
| Web search for `querytracker.net API documentation developer access` | No hits for an official QT API. Only unrelated products with similar names ("Enquiry Tracker", "Agents.NET") surfaced. |
| Web search for `querytracker.net public API for agents literary queries` | Surfaced only a third-party **Apify scraper actor** (see [02-existing-implementations.md](/C:/src/mcp-server-query-tracker/research/02-existing-implementations.md)) — not an official API. |
| `https://querytracker.net/robots.txt` | Exists and disallows `/admin/`, `/exports/`, `/images/`, `/api/`, `/vendors/`. The `/api/` entry confirms an internal API path exists, but it being in `robots.txt` (rather than documented) indicates it's a private, internal endpoint for the site's own front end, not a public API. |
| DNS lookup for `api.querytracker.net` | `No such host is known` — no API subdomain exists. |
| `https://querytracker.net/sitemap.xml` | 404 Not Found. |
| `/help/` index page (full site help nav) | Lists every help topic on the site (account settings, searching, tracking, projects, private listings, QueryManager, agents/queries FAQ, "Lawyer Stuff" section with Privacy Policy / Cancellation Policy / Cookies / Disclaimer). **No "API", "Developer", or "Integrations" section anywhere in the nav.** |
| `/help/faq`, `/help/about`, `/help/qm/about` | Describe the product (QueryTracker for authors, QueryManager for agents) in detail. No mention of an API, export feed, or webhook. The only "export" feature mentioned is a manual CSV export/print of your own query list, gated behind a Premium subscription. |
| Site homepage markup | The page bootstraps a `PHP` JS global with enums (`SENT_TYPE`, `REPLY_TYPE`, `SEARCH_STATUS`, etc. — see [03-data-model-notes.md](/C:/src/mcp-server-query-tracker/research/03-data-model-notes.md)) and loads `main-min.js`, which drives a client-rendered app that fetches data from the internal (disallowed) `/api/` path. This is an internal implementation detail, not a published interface, and is not versioned or documented for outside use. |

## Conclusion

There is **no sanctioned way to integrate with querytracker.net programmatically**. Any "API layer" built for this project would necessarily mean one of:

1. Scraping the public, unauthenticated HTML pages (directory/profile pages only).
2. Driving a headless browser against the authenticated web app (to reach query-tracking/dashboard data), which is fragile, likely against the spirit of the site's controls, and has not been attempted by any known open-source project.
3. Reaching out to querytracker.net directly to ask about a data license or partnership (no such program is advertised, but asking is the only way to get anything beyond public pages).

See [04-legal-and-ethical-considerations.md](/C:/src/mcp-server-query-tracker/research/04-legal-and-ethical-considerations.md) for the risk profile of option 1/2, and [05-recommendations.md](/C:/src/mcp-server-query-tracker/research/05-recommendations.md) for the suggested path.
