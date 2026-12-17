# mcp-server-query-tracker

An [MCP (Model Context Protocol)](https://modelcontextprotocol.io) server for [querytracker.net](https://querytracker.net), so AI assistants can read and work with your QueryTracker data.

> **Status:** The standalone read-only agent-search API is implemented. The MCP server and other capabilities remain planned.
>
> See [research/](/C:/src/mcp-server-query-tracker/research) for an investigation into API availability, prior art, and legal and ethical constraints. No official developer API was found; the site's internal API is undocumented and unofficial.

## Goal

Expose QueryTracker data to MCP-compatible clients (Claude Desktop, VS Code / GitHub Copilot, etc.) through two layers:

```
┌──────────────┐   stdio / MCP    ┌──────────────────┐   HTTPS / JSON   ┌────────────────┐   ┌─────────────────┐
│  MCP client  │ ───────────────► │  Local MCP server │ ───────────────► │   API layer    │ ─►│ querytracker.net │
│ (AI assistant)│ ◄─────────────── │   (Layer 2)      │ ◄─────────────── │   (Layer 1)    │ ◄─│                 │
└──────────────┘                  └──────────────────┘                  └────────────────┘   └─────────────────┘
```

### Layer 1 — API layer

A service that provides programmatic access to QueryTracker data. Responsibilities:

- Authenticate to querytracker.net on behalf of the user.
- Retrieve data (e.g. query letters, agents, submissions, responses, statistics) and normalize it into a clean, documented JSON API.
- Handle rate limiting, caching, pagination, and error mapping.
- Be usable on its own, independent of MCP.

### Layer 2 — Local MCP server

A lightweight MCP server that runs on the user's machine and calls the API layer. Responsibilities:

- Implement the MCP protocol (stdio transport) and register tools/resources.
- Translate MCP tool calls into API-layer requests and format the results for LLMs.
- Keep credentials in local configuration (environment variables), never in prompts.

Separating the layers keeps the MCP server thin and lets the API be reused, tested, and versioned independently.

## Planned capabilities

The exact tool set depends on what querytracker.net data can be accessed. Candidates:

| Tool | Description |
| --- | --- |
| `search_agents` | Search literary agents/agencies |
| `get_agent` | Details for a single agent |
| `list_queries` | List the user's tracked queries |
| `get_query` | Query details and observed submission and reply status fields |
| `get_statistics` | Response times and request/rejection stats |

These are placeholders and will be revised once the data source is confirmed.

The first planned MCP capability is authenticated agent search and filtering;
the standalone API layer now supports this search.
See the [search and filter API research](docs/api/agents-page.md#first-mcp-capability-search-and-filter-agents)
for the upstream request, supported observations, and unverified filters.

### Potential read-only API calls

Research from 2026-12-16 suggests an implementation could potentially expose
the following operations; only agent search is currently implemented:

- **Public data:** List pages of literary agents and retrieve public agent
  profiles, including sampled agency, location, query method, and genre information.
- **Authenticated account:** Search agents and agencies by name, paginate
  results, and retrieve name autocomplete suggestions.
- **Authenticated account:** List the active project's tracked queries and
  retrieve a query's observed submission and reply status and date fields.
- **Authenticated account:** List projects, retrieve project details and tags,
  and retrieve query notes, reminders, archive settings, and agent watch settings.

Authenticated behavior was observed in one owner's account. The undocumented
upstream API can change without notice; member features may depend on account
access. Anonymous requests to the tested internal API tasks returned a session
reload response, not the requested data. Authentication, permissions,
pagination edge cases, and errors need careful handling.

Complete query history, query letters, cross-project behavior, publisher
queries, and statistics are not sufficiently verified to promise. Creating or
updating data is outside this assessment. See
[implementation evidence](docs/api/implementation-evidence.md) and
[query detail schemas](docs/api/query-detail-schemas.md) for details.

## Repository layout

```
mcp-server-query-tracker/
├── src/api/      # Layer 1: standalone local HTTP API
├── src/mcp-server/ # Layer 2: future local MCP server
├── test/         # Isolated and opt-in live integration tests
├── docs/         # Design notes and API reference
└── README.md
```

## Getting started

Requires Node.js 24 or newer. From PowerShell:

```powershell
npm install
$env:QUERYTRACKER_USERNAME = '<your username>'
$env:QUERYTRACKER_PASSWORD = '<your password>'
npm start
```

In another terminal:

```powershell
Invoke-RestMethod 'http://127.0.0.1:3000/agents?name=David&itemsPerPage=10'
```

Avoid saving credentials in shell history or source files. The process binds only
to `127.0.0.1`; there is no local authentication, so other local processes can
read account-sensitive results. Responses may include private query fields and
access codes; do not log or publish them. See the [API contract and tests](docs/api/local-api.md)
for configuration, filters, limitations, and safe live-test setup.

The future MCP server could be configured along these lines; it does not exist yet:

```json
{
  "mcpServers": {
    "query-tracker": {
      "command": "<command to launch the server>",
      "env": {
        "QUERYTRACKER_API_URL": "http://localhost:<port>"
      }
    }
  }
}
```

## Roadmap

- [x] Determine how to access querytracker.net data — see [research/](/C:/src/mcp-server-query-tracker/research): no official API exists; see [research/05-recommendations.md](/C:/src/mcp-server-query-tracker/research/05-recommendations.md) for the recommended approach.
- [x] Choose language/runtime and project structure (TypeScript / Node.js)
- [ ] Implement authenticated agent search and filtering as the first MCP capability
- [ ] Implement the API layer with authentication and core read endpoints (agent search available)
- [ ] Implement the local MCP server and tools
- [ ] Tests, error handling, and rate limiting
- [ ] Packaging and usage documentation

## Notes

- This project is unofficial and not affiliated with querytracker.net. Respect the site's terms of service and rate limits.
- Credentials must never be committed to the repository.

## License

To be determined.
