# Access rules and personal-data export

Checked 2026-12-16 using public, anonymous pages. This is an evidence summary,
not legal advice or authorization to automate, reuse, or redistribute data.
Site rules and features can change.

## Rules and permission

- [robots.txt](https://querytracker.net/robots.txt) currently lists
  `Disallow` for `/admin/`, `/exports/`, `/images/`, `/api/`, and
  `/vendors/` under `User-agent: *`. It is a crawler directive, not a
  license, a legal conclusion, or a substitute for permission; paths not
  listed are not thereby granted for integration or bulk collection.
- The public [help index](https://querytracker.net/help/) lists Privacy
  Policy, Cancellation Policy, About Cookies and Disclaimer under “Lawyer
  Stuff”; that index does not list a terms or automated-access policy. A
  targeted web search did not establish one either. This is not proof no
  other agreement or restriction exists. On 2026-12-16 the user stated they
  have special permission to ignore robots.txt; this statement was not
  independently verified, and its scope and any other applicable terms are
  unknown. No direct confirmation from QueryTracker was obtained; clarify
  the proposed use, rate, retention and redistribution with
  [QueryTracker support](https://querytracker.net/help/contact) as needed.
- The [privacy policy](https://querytracker.net/help/privacy/) says recorded
  query information appears in anonymous reports and charts, and describes
  public-comment and volunteered success-story exceptions to anonymity.
  The [FAQ](https://querytracker.net/help/faq/) also describes a
  QueryManager same-agency sharing exception. The
  [disclaimer](https://querytracker.net/help/disclaimer/) advises verifying
  agent information and does not guarantee its accuracy.

## Two documented data access descriptions

| Source | What it says | What it does not establish |
| --- | --- | --- |
| [FAQ: export or print a query list](https://querytracker.net/help/faq/) | Open Agents or Publishers menu and select Export or Print; exporting and printing are Premium-only. | File format, columns, coverage of letters, status history or statistics, and whether both menus produce identical schemas. |
| [Privacy policy: termination section](https://querytracker.net/help/privacy/) | Upon request, the user's **query data** can be sent in CSV form. It also describes removal of query data upon request. | That this is the same export as the Premium UI; required subscription, request procedure, fields, completeness, or coverage of letters, history and statistics. |

Neither source establishes a **full personal-data CSV export** or promises
that stored query letters, attachments, complete status/change history,
projects, or aggregate statistics are included. “Query data” is not a
field-level specification. No CSV was requested, downloaded, opened, or
tested; no `/exports/` or internal endpoint was accessed in this follow-up.
The older claim in `research/04-legal-and-ethical-considerations.md` that a
“full data export” is available is broader than the quoted policy supports.
Likewise, `research/05-recommendations.md` assumes the Premium menu provides
a CSV; the FAQ only establishes an export feature, not its format.

## Safe assistance and unresolved observations

If the owner chooses, they can inspect their own signed-in UI locally without
sharing credentials, cookies, tokens, private text or raw exports:

1. Note the account tier and whether Agents and Publishers each display
   Export, its advertised format, scope and any visible limitations. Do not
   upgrade or change the account for this research.
2. If the owner already has an export or voluntarily exports their own data
   through the normal UI, inspect it locally and share **only** a sanitized
   list of column names, data types, and whether representative fields for
   query records, letters, history and statistics are present. Do not paste
   rows or infer absence from an empty account; protect identifying headers
   if any. Avoid uploading the file to third parties.
3. If comfortable contacting support, ask whether the policy's CSV request
   is separate from the Premium menu, who is eligible, how to request it,
   and what categories and history it includes. No request should contain
   credentials or private query content.

An authenticated zero-match search and profile can similarly be inspected
locally for visible empty-state text, pagination, and field availability;
report only redacted structure, not account-specific results. These steps
are optional and do not establish permission for automated access.

## Checks made

The follow-up fetched `robots.txt`, `/help/`, `/help/faq`,
`/help/privacy`, `/help/disclaimer/`, `/agents/search`, `/agents/2`,
`/agents/25`, `/agent/23405`, and `/agent/999999999` anonymously over
HTTPS. The FAQ and privacy URLs redirected to their trailing-slash versions.
The five directory/profile routes were also fetched with a simple anonymous
client to check status codes; `/agents/search` and `/agent/23405` were
fetched once more to inspect representative HTML. The direct-client
requests were spaced by two seconds. Two targeted web searches looked for
QueryTracker automation terms and CSV coverage. No account was used, no
form submitted, and no restricted API or export route was requested.
