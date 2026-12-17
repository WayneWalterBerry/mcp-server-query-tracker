# Project Context

- **Project:** mcp-server-query-tracker
- **Purpose:** An MCP server intended to let assistants work with QueryTracker data.
- **Stage:** Early planning; implementation and technology choices are not yet established.
- **Created:** 2026-12-16

## Core Context

Parker develops the planned API layer and local MCP server. The project overview is in `README.md`; research and API observations are in `research/` and `docs/`.

## Learnings

### 2026-12-16 — API readiness assessment

- Documentation supports a bounded prototype design, not implementation of the complete planned API: no runtime, v1 scope, upstream-access decision, or local JSON contract has been agreed. `docs/api/` describes observations of an unofficial internal API, not permission to use it; `research/05-recommendations.md` recommends public HTML and locally imported user CSV instead.
- The public HTML path needs field-level parsing, search and pagination evidence; personal-query CSV shape and coverage are unverified. Observed authenticated internal API rows and details do not establish completeness, status-history semantics, cross-project coverage, or statistics units, and must not be used as evidence for the CSV or HTML paths.
- Account owner authorization does not by itself resolve the site's automated-access constraints. Seek a project decision and upstream permission where appropriate before live integration; never request credentials or include private content in research findings.
