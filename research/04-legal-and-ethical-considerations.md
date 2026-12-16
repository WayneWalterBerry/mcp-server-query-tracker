# Legal & Ethical Considerations

This is a summary of what was found regarding terms of use, robots exclusion, and automated access — **not legal advice**. Anyone building the API layer for this project should get their own legal review before scraping or automating access to a third-party site, especially for anything beyond personal/research use.

## robots.txt

```
User-agent: *
Disallow: /admin/
Disallow: /exports/
Disallow: /images/
Disallow: /api/
Disallow: /vendors/
```

- Everything **not** listed (including `/agent/<id>`, `/agents/search`, `/help/...`) is allowed for crawlers under the Robots Exclusion Protocol.
- `/api/` is explicitly disallowed — the site owner does not want crawlers/bots hitting its internal API, even though that same API is what the public pages' own JavaScript calls to render content for ordinary browser visitors.
- `/exports/` and `/admin/` being disallowed suggests internal/administrative tooling, not a public data-export feature.

## No standalone Terms of Service page found

- The `/help/` navigation's "Lawyer Stuff" section lists only: **Privacy Policy**, **Cancellation Policy**, **About Cookies**, **Disclaimer**. There is no "Terms of Service," "Terms of Use," or "Acceptable Use Policy" page anywhere in the site's own navigation.
- Direct guesses (`/terms`, `/tos`, `/help/terms`) were not confirmed to resolve during this research.
- The third-party Apify scraper's own documentation says "review QueryTracker's terms of service" but links to the **Privacy Policy** — strong circumstantial evidence that no separate ToS exists, or at least that none is easily discoverable.

### Privacy Policy highlights (`/help/privacy`)

- Site only collects information users themselves provide.
- User query/agent data is aggregated anonymously into public reports/statistics; individual users' personal query history is not shared with agents/publishers or sold to third parties.
- Users can request full data export (CSV) or deletion of their personal data.
- Says nothing about scraping, bots, or automated access to the site itself.

### Disclaimer (`/help/disclaimer`)

- Agent/publisher listings are not endorsements; QueryTracker doesn't guarantee accuracy — users should verify against the agent's own site.
- Not relevant to automated access.

## Practical risk assessment

| Approach | Legal/ethical signal | Notes |
| --- | --- | --- |
| Reading public `/agent/<id>` and `/agents/search` pages at a low, human-like rate | **Lowest risk.** Allowed by `robots.txt`; data is unauthenticated and already redistributed via a paid Apify actor with no apparent pushback from QueryTracker. | Still a gray area without an explicit ToS grant; "allowed by robots.txt" is not the same as "licensed for reuse," especially for redistribution/commercial use. |
| Calling the internal `/api/*` endpoints directly (bypassing the rendered HTML) | **Higher risk.** Explicitly disallowed in `robots.txt`; undocumented, unversioned, and clearly intended for the site's own front end only — it can change without notice and accessing it looks more like "unauthorized access" than "reading a public page." | Avoid. Even though `robots.txt` is only a crawler convention and not a technical/legal barrier, deliberately disallowed paths are a much clearer signal of the owner's intent than silence. |
| Automating the **authenticated** dashboard (logging in as a real user, e.g. via headless browser, to pull *that user's own* query-tracking data) | **Medium risk, different category.** This is a user accessing their *own* data through automation rather than scraping someone else's content — closer to "personal data export automation" than "scraping," but still likely against the spirit of a site that provides no API and gates CSV export behind a paid tier and a manual UI action. Session/credential handling also raises security considerations for an MCP server (credentials would need to live in the user's own local environment, never sent to a third party). | Any implementation should be opt-in, use the user's own credentials stored locally, and ideally only automate what a manual CSV export already allows (own data, own account), not bulk/third-party data. |
| Reselling, republishing, or building a competing product from scraped agent data | **Highest risk.** Likely to draw a cease-and-desist regardless of technical legality (see the hiQ v. LinkedIn line of case law on scraping public data cited in general research — scraping purely public data is not automatically illegal in the US, but ToS-based contract claims and C&Ds remain a real possibility). | Out of scope for a personal MCP tool; flagged here only because the Apify actor markets itself for "lead generation" and "data reselling" use cases. |

## Recommendation on legal risk

Given there's no published ToS and no automated-access policy to violate in that sense, but a clear robots.txt signal about `/api/`, the safest and most defensible design is:

1. Treat public, unauthenticated profile/search pages as the only data source for anything beyond the individual user's own account.
2. Never call the internal `/api/*` paths directly.
3. For anything involving a user's own tracked queries, require the user's own login (their own session/cookie, obtained by them, never stored or transmitted anywhere except locally) and keep automation volume consistent with normal manual browsing — this project should behave like a personal productivity tool, not a bulk scraper.
4. Consider reaching out to querytracker.net to ask about a legitimate data-sharing/API arrangement before shipping anything beyond personal, low-volume use. No contact was made as part of this research.

See [05-recommendations.md](/C:/src/mcp-server-query-tracker/research/05-recommendations.md) for how this shapes the API layer design.
