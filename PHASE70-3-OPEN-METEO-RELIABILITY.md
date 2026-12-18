# Phase 70.3 — Open-Meteo Weather API Reliability & Request Optimisation

## Status
Implementation committed to `phase-70-3-open-meteo-reliability`. Preview deployment and live validation are pending. Production has not been changed.

## Evidence from Phase 70.2
The user-run Phase 70.2 browser audit tested 14 routes at desktop and mobile viewports (28 route/viewport cases). It recorded 6 HTTP 429 responses, all from `api.open-meteo.com`, across six desktop route profiles. No navigation failures or JavaScript page exceptions were recorded. The audit's retry-after values were 22, 18, 14, 10, 6 and 3 seconds.

This establishes that Open-Meteo returned rate-limit responses during that run. It does not by itself prove the complete cause or establish a provider quota.

## Implemented changes
- Added one shared Open-Meteo request broker for all three forecast call sites in `app.js` (main weather forecast, resort-map modal and smart-trip comparison).
- Deduplicates simultaneous requests for the exact same URL using an in-flight promise map.
- Adds a 10-minute session cache, surviving same-tab route navigations and page reloads within the session.
- Serializes outbound Open-Meteo requests and enforces at least 1.1 seconds between requests.
- On HTTP 429, honours the response `Retry-After` header (bounded to 1–30 seconds; defaults to 5 seconds) and retries once only.
- If a refresh fails, serves a cached response only when it is no older than six hours and labels the displayed forecast as potentially out of date.
- Forced refresh bypasses the fresh-cache shortcut; successful responses replace the cached entry.
- The smart-trip comparison identifies when it is using stale cached forecast data.
- Removed direct browser `fetch()` calls to Open-Meteo from the three existing call sites; all route through `fetchOpenMeteo()`.

## Validation
Run the new browser validation from the cloned Phase 70.3 branch after its Cloudflare preview is ready:

```powershell
npm install --no-save playwright
npx playwright install chromium
node scripts/phase70-3-open-meteo-validation.mjs "YOUR_PHASE_70_3_PREVIEW_URL" --screenshots
```

The runner tests the same 14 routes in desktop and mobile viewports. Unlike the Phase 70.2 runner, it keeps one tab open per viewport while navigating routes, so sessionStorage caching is exercised across same-tab navigation. It records Open-Meteo request URLs/counts, duplicate URL counts, HTTP 429/403/5xx responses, failed requests, console errors and page exceptions.

Expected report:
`phase70-3-artifacts/open-meteo-audit.json`

A successful result is not assumed until the report is reviewed. Compare the new 429 count and Open-Meteo request volume against Phase 70.2's six 429 responses.

## Limitations
- The 10-minute cache is scoped to a browser tab's sessionStorage; separate tabs/devices have separate caches.
- The browser request broker is not a server-side shared cache and cannot coordinate traffic across visitors.
- A 429 retry may wait up to 30 seconds to respect provider guidance.
- Cached data is not represented as live observation; stale responses are explicitly labelled.
- The request spacing is a conservative client-side throttle, not a guarantee against provider-side rate limits.

## Release policy
Development branch only. Do not merge or deploy to production without explicit user approval.
