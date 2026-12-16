# Research: querytracker.net API & Prior Art

This folder documents investigation into how to build the two-layer architecture described in the root [README.md](/C:/src/mcp-server-query-tracker/README.md):

1. **API layer** — talks to querytracker.net and exposes clean data.
2. **Local MCP server** — talks to the API layer and exposes MCP tools.

## Contents

| File | Summary |
| --- | --- |
| [01-api-availability.md](/C:/src/mcp-server-query-tracker/research/01-api-availability.md) | Whether querytracker.net has an official/public API, developer docs, or partner program. **Answer: no.** |
| [02-existing-implementations.md](/C:/src/mcp-server-query-tracker/research/02-existing-implementations.md) | Search of GitHub/web for existing querytracker.net integrations, scrapers, or MCP servers. |
| [03-data-model-notes.md](/C:/src/mcp-server-query-tracker/research/03-data-model-notes.md) | Reverse-engineered notes on the site's data model, URL structure, and enums, gathered from public pages only. |
| [04-legal-and-ethical-considerations.md](/C:/src/mcp-server-query-tracker/research/04-legal-and-ethical-considerations.md) | robots.txt, privacy policy, and ToS findings; risk notes for any scraping/automation approach. |
| [05-recommendations.md](/C:/src/mcp-server-query-tracker/research/05-recommendations.md) | Recommended path forward for the API layer given the above. |

## TL;DR

- **No official API.** querytracker.net does not publish a developer API, API docs, or a partner/integration program.
- **An internal API exists but is private.** The site is a server-rendered shell + client-side app that calls an internal `/api/` endpoint to fetch data (agent profiles, search results, dashboard). That path is explicitly disallowed in `robots.txt` and is undocumented/unauthenticated-by-design-for-third-parties.
- **No existing MCP server or dedicated open-source client for querytracker.net was found** on GitHub. The only third-party integration found is a paid, community-built **Apify "Actor"** that scrapes public `/agent/<id>` profile pages by brute-forcing sequential numeric IDs.
- **Public, unauthenticated data is limited** to agent/publisher directory profile pages (name, agency, genres, query method, open/closed status, social links, last-updated date) and static help/marketing pages. All query-tracking, statistics, and reporting data requires a logged-in (often paid "Premium") account.
- **No explicit Terms of Service page was found**, only a Privacy Policy, Cancellation Policy, Cookie notice, and Disclaimer. None of them explicitly address automated access/scraping, but `robots.txt` signals the site owner does not want bots in `/api/`, `/admin/`, `/exports/`, or `/vendors/`.

See [05-recommendations.md](/C:/src/mcp-server-query-tracker/research/05-recommendations.md) for what this means for the project's design.
