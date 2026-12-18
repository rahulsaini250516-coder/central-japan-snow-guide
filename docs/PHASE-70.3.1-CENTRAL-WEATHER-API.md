# Phase 70.3.1 — Central Weather API Architecture

## Scope
Move browser forecast traffic from direct Open-Meteo requests to the same-origin Cloudflare Worker endpoint:

- `GET /api/weather/forecast`
- The browser keeps its short session cache and calls this endpoint.
- The Worker validates coordinate inputs and permits only an explicit set of forecast query parameters. It never accepts an arbitrary upstream URL.
- Successful responses are cached using the Workers Cache API where available, with a six-hour retention window and a ten-minute freshness window.
- A per-isolate in-memory cache and in-flight map suppress repeated work within a Worker isolate.
- A per-isolate request queue spaces upstream requests by at least 1.1 seconds.
- If Open-Meteo fails, a cached response no older than six hours is returned with an explicit stale marker. Otherwise the Worker returns HTTP 503.
- The browser does not save stale responses as fresh session-cache entries.

## Important deployment limitation
The Workers Cache API is edge-location scoped, not a single globally coordinated database. The in-memory queue and in-flight map are also isolate-scoped. This phase reduces duplicate requests and provides edge caching, but it does **not** guarantee a single global rate limiter across all Cloudflare locations. A Durable Object or another shared coordination service would be a separate infrastructure decision if measured traffic still exceeds provider limits.

## Validation
Run from the repository root after the branch preview is available:

```powershell
node scripts/phase70-3-open-meteo-validation.mjs "YOUR_PHASE_70_3_1_PREVIEW_URL" --screenshots
```

The report is written to `phase70-3-artifacts/open-meteo-audit.json` and includes:
- 14 routes across desktop and mobile
- same-origin weather endpoint request counts and duplicates
- edge cache HIT/MISS/STALE response counts
- upstream HTTP 429/403/5xx status signals
- navigation failures, page exceptions, console errors and failed requests

The script is read-only and does not deploy or modify the website.

## Release safety
This phase is on `phase-70-3-1-central-weather-api`, based on `phase-70-3-open-meteo-reliability`. It does not merge to the production branch or deploy production.
