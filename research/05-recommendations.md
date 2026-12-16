# Recommendations

Based on [01-api-availability.md](/C:/src/mcp-server-query-tracker/research/01-api-availability.md), [02-existing-implementations.md](/C:/src/mcp-server-query-tracker/research/02-existing-implementations.md), [03-data-model-notes.md](/C:/src/mcp-server-query-tracker/research/03-data-model-notes.md), and [04-legal-and-ethical-considerations.md](/C:/src/mcp-server-query-tracker/research/04-legal-and-ethical-considerations.md).

## Headline takeaway

querytracker.net has **no official API**. Any "API layer" this project builds is, necessarily, a **wrapper around HTML pages**, not a client for a documented service. That changes the shape of both layers from what a typical "API + MCP server" project looks like.

## Scope the API layer by data source, not by ambition

Split the API layer into two clearly separated, independently feature-flagged capabilities so users and contributors understand exactly what's "safe" (public data) vs. "requires the user's own account and more caution" (personal query data):

### A. Public directory data (recommended default — lower risk)
- Source: unauthenticated `/agent/<id>`, `/agents/search`, `/publishers/search`, `/agents/updates`, `/agents/top-10` pages.
- Fields: the ones documented in [03-data-model-notes.md](/C:/src/mcp-server-query-tracker/research/03-data-model-notes.md) (`agent_name`, `agency`, `genres`, `is_accepting_queries`, `query_method`, `social_links`, `last_updated`, etc.)
- Implementation: HTML scraping (the data is client-rendered from an internal JSON endpoint we should **not** call directly — see below) or headless-browser rendering, with:
  - A low, polite request rate (the one known third-party scraper uses 5 concurrent requests; a personal tool should be well under that).
  - HTTP caching / local persistence so repeated MCP tool calls don't re-hit the site.
  - Respect for `robots.txt` (`/admin/`, `/exports/`, `/images/`, `/api/`, `/vendors/` are off-limits).
- This is the only part of the API layer that works **without the user having a QueryTracker account**.

### B. The user's own tracked-query data (optional, higher trust, opt-in — higher risk/complexity)
- Source: the authenticated dashboard, reachable only after the user's own login.
- Because there's no API, the only way to reach this is session-based automation (e.g. headless browser with the user's own stored session/cookie) or asking the user to manually export their own CSV (which QueryTracker already supports for Premium members, per `/help/faq`) and having the API layer ingest that file locally.
- **Recommend starting with the CSV-import approach, not live browser automation.** It's simpler, doesn't touch querytracker.net's live site at request time, can't be confused with scraping someone else's data, and matches a feature the site already explicitly supports. Live session automation can be a stretch goal if this path proves too limited.
- Credentials (if ever needed) must stay in the user's local environment (e.g. env vars read by the local API layer process) and must never be sent anywhere outside the user's own machine → querytracker.net.

## Concretely, what the two project layers should look like

### Layer 1 — API layer
- A small local HTTP/JSON service (language TBD) with endpoints roughly mirroring the "Planned capabilities" table in the root README, but re-scoped:
  - `GET /agents?search=...` → wraps `/agents/search`.
  - `GET /agents/{id}` → wraps `/agent/{id}`.
  - `GET /agents/updates` → wraps `/agents/updates`.
  - `POST /my-queries/import` (CSV upload) → parses a user's manually-exported QueryTracker CSV into structured records, no live scraping needed for this one.
- Internally: an HTML-scraping or headless-rendering client, **never** calling the disallowed `/api/*` path directly, with caching and rate-limiting built in from day one (not bolted on later).
- Because there's no stable, versioned upstream contract, this layer should have its own test fixtures (saved HTML snapshots) so breakage from querytracker.net changing its markup is caught by tests rather than silently by users.

### Layer 2 — Local MCP server
- Thin wrapper exposing MCP tools that call Layer 1 (per the original architecture in the root README). No change needed there, other than tool docs should be explicit that `search_agents`/`get_agent`-style tools only ever return public directory data, and any "my queries" tool is powered by locally-imported CSV data, not live scraping of the user's account.

## Process recommendation

Before investing significant implementation effort, consider a short, low-cost outreach to querytracker.net (via their `/help/contact` form) describing the project and asking whether they're open to a lightweight, rate-limited integration or a data-sharing arrangement. No existing public program exists today, but asking costs little and could materially change the legal/ethical posture of the project (from "tolerated scraping" to "sanctioned integration"). This was **not** done as part of this research and is left to the project owner's judgment/outreach.

## Open questions for the project owner

1. Is the "my queries" feature (Layer 1 part B) actually needed for v1, or is a public-directory-only MCP server (search/browse agents, check open/closed status, see recent updates) sufficient to start?
2. What implementation language/runtime should Layer 1 and Layer 2 use? (Not yet decided; see root README roadmap.)
3. Should the project attempt outreach to querytracker.net before or after a first working prototype?
