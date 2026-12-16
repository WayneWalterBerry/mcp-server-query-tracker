# mcp-server-query-tracker

An [MCP (Model Context Protocol)](https://modelcontextprotocol.io) server for [querytracker.net](https://querytracker.net), so AI assistants can read and work with your QueryTracker data.

> **Status:** Early planning. Nothing is implemented yet. This document describes the intended design.
>
> See [research/](/C:/src/mcp-server-query-tracker/research) for an investigation into whether querytracker.net has an official API, prior art on GitHub, and the legal/ethical constraints that shape the design below. **Short version: there is no official API**, so the "API layer" below is necessarily a wrapper around public pages, not a documented upstream service.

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
| `get_query` | Details and status history for a query |
| `get_statistics` | Response times and request/rejection stats |

These are placeholders and will be revised once the data source is confirmed.

## Repository layout (proposed)

```
mcp-server-query-tracker/
├── api/          # Layer 1: API layer
├── mcp-server/   # Layer 2: local MCP server
├── docs/         # Design notes and API reference
└── README.md
```

## Getting started

Setup instructions will be added once the first implementation lands. The intended flow:

1. Configure credentials for querytracker.net (environment variables).
2. Start the API layer.
3. Add the local MCP server to your MCP client configuration, for example:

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
- [ ] Choose language/runtime and project structure
- [ ] Implement the API layer with authentication and core read endpoints
- [ ] Implement the local MCP server and tools
- [ ] Tests, error handling, and rate limiting
- [ ] Packaging and usage documentation

## Notes

- This project is unofficial and not affiliated with querytracker.net. Respect the site's terms of service and rate limits.
- Credentials must never be committed to the repository.

## License

To be determined.
