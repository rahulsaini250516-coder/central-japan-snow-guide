# Phase 70.2 — External Resource Reliability & Rate-Limit Audit

**Project:** YUKITERRA JAPAN  
**Base:** `phase-70-1-browser-mobile-validation`  
**Working branch:** `phase-70-2-resource-reliability-audit`  
**Scope:** Reduce avoidable external photo API bursts and add origin-level diagnostics. No production merge or deployment.

## Evidence from Phase 70.1

The supplied 28-case browser report recorded:
- 0 failed navigations and 0 JavaScript page exceptions.
- 0 horizontal-overflow cases.
- Multiple console resource errors reporting HTTP 429.
- The Phase 70.1 runner recorded console text only, not the failing request URL, response headers, or provider. Therefore the 429 origin was not proven by that report.

HTTP 429 means a server is rate-limiting requests. The response may include `Retry-After`; clients should respect it and avoid immediate retry loops.

## Code changes in this phase

### 1. Wikimedia Commons photo discovery pacing

The previous photo lookup launched up to six Commons API searches concurrently for each resort. Lazy-loaded resort cards could therefore create bursts against a shared public API.

Changes in `app.js`:
- Limit each resort lookup to two relevant search phrases instead of six.
- Serialize Commons photo API requests through a shared in-page queue.
- Enforce a minimum 350 ms gap between requests.
- On HTTP 429, honor a valid `Retry-After` value (capped at 30 seconds); otherwise wait 1.8 seconds.
- Retry a rate-limited photo request once only. No unbounded retry loop.
- Keep existing curated/local visual fallbacks and photo attribution behavior.

This is a preventive mitigation for the known burst-prone photo-search path. It is not a claim that Wikimedia was the provider responsible for the previously observed 429s.

### 2. External resource diagnostics

Added `scripts/phase70-2-resource-reliability-audit.mjs`.

The runner checks the same 14 routes at desktop (1440×900) and mobile emulation (390×844), while recording:
- Exact URL and hostname for HTTP 429, 403, and 5xx responses.
- Resource type and page/viewport where each response occurred.
- `Retry-After`, rate-limit remaining, and content type headers when exposed.
- Failed network requests and JavaScript/console errors.
- A per-host summary with representative URLs.

Output:
- `phase70-2-artifacts/resource-audit.json`
- Optional screenshots in `phase70-2-artifacts/desktop` and `phase70-2-artifacts/mobile`.

## Run against the Phase 70.2 preview

```powershell
node scripts/phase70-2-resource-reliability-audit.mjs https://YOUR-PHASE-70-2-PREVIEW-URL --screenshots
```

Upload `phase70-2-artifacts/resource-audit.json` here. The host summary will identify which provider actually returns 429 so the next fix can be provider-specific rather than speculative.

## Acceptance criteria

- All 28 route/viewport navigations complete.
- No uncaught JavaScript page errors.
- No unexplained 429 responses; any remaining 429 has a known host, endpoint, and retry guidance.
- External request failures degrade to existing fallback/empty states without breaking page rendering.
- No unbounded retry loops or uncontrolled request fan-out.
- Repeat audit after any provider-specific fix.

## Release gate

**Status: implementation committed; live Phase 70.2 audit pending preview deployment and user-run report.**

No claim is made that live resource errors are resolved until the new diagnostic runner is executed against the Phase 70.2 preview and its JSON report is reviewed.

**Production remains unchanged.**
