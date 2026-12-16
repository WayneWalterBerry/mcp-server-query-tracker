# Existing Implementations / Prior Art

**Question:** Does anything already do what this project wants to do (an API or MCP server for querytracker.net), even partially?

**Answer:** No MCP server exists. No dedicated open-source querytracker.net API client exists. There is exactly one third-party paid scraper for public agent-directory pages.

## GitHub search

Searched via `gh search repos querytracker` and `gh search code "querytracker.net"`.

- **`gh search repos querytracker`** — all ~10 results are unrelated projects that happen to share the generic name "query tracker" (e.g. a MERN-stack internal ticketing app, a DB-query-audit tool, a carbon-query monitor). None reference querytracker.net.
- **`gh search code "querytracker.net"`** — ~30 results, almost entirely noise from large generic datasets: domain/hostname lists (ad-blocker rule sets, DNS block lists, "sites a crawler has seen" corpora), and one repo (`WayneWalterBerry/Squad-PublishingTeam`, this user's own prior repo) and a writing-related skills library (`skills-library/traditional-publishing/SKILL.md`) that mentions querytracker.net only as a resource link for authors, not as code that talks to it.
- **No MCP server** (`mcp-server-query-tracker`-style) for querytracker.net, QueryManager, or literary-agent data in general was found on GitHub.
- Searching MCP-specific terms (`"querytracker" "mcp server"`) returned only unrelated MCP servers for other products (e.g. a Request Tracker/RT ticketing MCP server, which is a different "query tracker"-sounding product; a generic web-scraping MCP server not specific to this site).

## Apify "QueryTracker Literary Agent Directory Scraper"

- **URL:** https://apify.com/jungle_synthesizer/querytracker-literary-agent-directory-scraper
- **What it is:** A paid, community-built ("BowTiedRaccoon") Apify Actor — a hosted scraper, not a library or server you run yourself, and not affiliated with QueryTracker.
- **Pricing:** $0.50 per 1,000 records scraped (pay-per-event).
- **Stats at time of research:** 4 total users, 0 monthly users, 100% run success rate, no ratings — i.e. very low adoption, not a mature or widely trusted project.
- **How it works:** Enumerates sequential numeric agent IDs (observed active range roughly `4901`–`23405+`) and fetches `https://querytracker.net/agent/<id>` for each one, skipping IDs that return "Agent Not Found". No login is used or required — it only reads data visible to anonymous visitors.
- **Fields extracted** (see [03-data-model-notes.md](/C:/src/mcp-server-query-tracker/research/03-data-model-notes.md) for the full schema):
  `agent_id`, `agent_name`, `agency`, `agency_website`, `genres`, `is_accepting_queries`, `query_method`, `profile_url`, `social_links`, `last_updated`.
- **Explicit limitation stated by the actor's own docs:** "Premium-tier fields are not scraped" — i.e. even this scraper only reaches the free/public profile data, not query/response statistics, which live behind login.
- **Its own disclaimer:** "Always review QueryTracker's terms of service before using scraped data commercially" (linking, notably, to QueryTracker's *Privacy Policy* page — because there is no separate Terms of Service page to link to).

## Conclusion

This project would be the **first known open MCP server for querytracker.net**, and essentially the first known reusable, inspectable (non-paid-black-box) tool of any kind for accessing its data programmatically. There is no existing codebase to build on; the API layer will have to be designed from scratch against public pages only (see [05-recommendations.md](/C:/src/mcp-server-query-tracker/research/05-recommendations.md)).
