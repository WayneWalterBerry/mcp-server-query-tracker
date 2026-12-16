# Data Model Notes (from public pages only)

These notes come **only** from content visible to an anonymous visitor: the homepage, public agent profile pages, and public help pages. No login was used, no authenticated areas were accessed, and the internal `/api/` path (disallowed by `robots.txt`) was not queried.

## Site architecture

- Server-rendered PHP shell + client-side JS app (`/js/main-min.js`). The initial HTML for pages like `/agent/<id>` is mostly a shell — the actual agent data is populated client-side, almost certainly from the internal `/api/` endpoint disallowed in `robots.txt`.
- Pages observed:
  - `/` — homepage / marketing, "Most Recent Additions" and "Most Recent Updates" agent feed (5 agents each).
  - `/agent/<id>` — public agent profile (numeric ID in URL, e.g. `/agent/23405`).
  - `/agents/search`, `/agents/updates`, `/agents/top-10`, `/agent/suggest` — directory browsing/suggestion.
  - `/publishers/search`, `/publisher/suggest` — same for publishers.
  - `/offers`, `/offers/show_interviews` — offers of representation / success stories.
  - `/clients` — "Who Reps Whom".
  - `/dashboard`, `/dashboard/join`, `/dashboard/premium` — authenticated area / sign-up / premium upsell.
  - `/help/...` — the full help/FAQ tree (see [01-api-availability.md](/C:/src/mcp-server-query-tracker/research/01-api-availability.md) for the list).
  - `/book_quotes` — marketing page for an affiliated book.

## Agent ID space

- IDs are sequential integers. Observed values seen in the wild range from at least `4901` up to `23405` (per the homepage's "Most Recent Additions" as of this research and the Apify actor's documented full range `4901`–`21852+`).
- Not every ID resolves to a real agent — many return "Agent Not Found", so the space is sparse (the Apify actor estimates ~1,800–2,200 active profiles across the full numeric range).
- IDs are not reused/guessable by name; they must be discovered via search/listing pages or brute-force enumeration.

## Agent profile fields (public, free tier)

Based on the third-party scraper's documented output schema (corroborated by the visible profile page structure — "General", "Query Methods", "Genres", "Profile History" sections):

| Field | Type | Notes |
| --- | --- | --- |
| `agent_id` | string/int | Numeric ID from the URL path. |
| `agent_name` | string | Includes honorific, e.g. `"Ms. Alice Speilburg"`. |
| `agency` | string | Literary agency name. |
| `agency_website` | string (URL) | From the agent's "General" section. |
| `genres` | string (comma-separated) | Fiction/non-fiction sub-genres the agent represents. |
| `is_accepting_queries` | boolean | Open vs. closed to unsolicited queries. |
| `query_method` | string | e.g. `QueryManager`, email, online form, postal mail. |
| `profile_url` | string (URL) | Canonical `https://querytracker.net/agent/<id>`. |
| `social_links` | string (comma-separated URLs) | Twitter/X, Instagram, etc. |
| `last_updated` | string | Date + short change summary, e.g. `"05/16/2026 - Closed to queries."` |

**Premium-tier / authenticated-only fields are not visible publicly** and were not investigated (would require a logged-in account and is out of scope for anonymous research).

## Query / submission data model (inferred from client-side JS enums)

The homepage and agent-profile pages both bootstrap a `PHP` JavaScript object with these enums, which describe how QueryTracker models a user's own query-tracking data (this is the data model for the **authenticated** dashboard features, not public data — useful for understanding the domain even though we can't access it without an account):

```js
SENT_TYPE = { empty: -1, added: 0, snail: 1, email: 2, form: 3, live: 4, ref: 5, withdraw: 6, qm: 7, unknown: 20 }
// Added to Query List / Snail Mail / E-Mail / Online Form / In Person / Referral-Contest-Pitch / Withdrawn by Author / QueryManager Form / Unknown

REPLY_TYPE = { reject: 4, partial: 5, full: 6, closed: 7, revise: 9, offer: 10, more: 11, withdraw: 12 }
// Rejected / Partial-or-proposal request / Full request / Closed-No Response / Revise and Resubmit / Offer of representation / Request Additional Pages / Withdrawn by Author

SEARCH_SHOW = { full: 0, queries: 1, disregards: 2, qm: 3, private: 4, archive: 5 }
SEARCH_STATUS = { any: 0, not_rejects: 1, added: 2, outstanding: 11, rejects: 12, closed: 13, requests: 14, withdraw: 15, offers: 16, auto_tracked: 17, outstandingQ: 18, outstandingS: 19 }
SEARCH_QUERY_METHOD = { any: 0, snail: 1, email: 2, form: 3, qm: 4 }

COUNTRIES = { USA, UK, CAN, AUS, NZ, IS, IRL, FRA, other }  // each with an image + label
```

A **query** (initial letter to an agent) and a **submission** (sending manuscript pages after a request) are modeled as distinct objects/timelines per the `/help/explorer` ("Data Explorer") documentation — each with its own sent-date, method, genre, word count, and reply data.

## QueryManager (sister product)

- `QueryManager.com` is a separate site used by *agents/publishers* (not authors) to receive and manage incoming queries via web forms instead of email.
- Authors submit through an agent's QueryManager form (no account needed) and can optionally link that submission to their QueryTracker account for automatic status tracking.
- No evidence of a public API for QueryManager either.

## What this means for an API layer

Only the **agent/publisher directory** (public profile fields above) is reachable without authentication. Everything about *a specific user's own query history* (the `SENT_TYPE`/`REPLY_TYPE` data) lives behind login and was not — and could not ethically/legally be — explored anonymously. See [05-recommendations.md](/C:/src/mcp-server-query-tracker/research/05-recommendations.md).
