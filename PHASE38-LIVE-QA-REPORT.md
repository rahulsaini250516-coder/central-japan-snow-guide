# Phase 38 — Live Website QA, Performance & Deployment Verification

**Project:** Toyama Central Snow Guide  
**Repository:** `rahulsaini250516-coder/central-japan-snow-guide`  
**Branch:** `main`  
**Audit date:** 17 December 2026  
**Production URL:** https://central-japan-snow-guide.rahulsaini-250516.workers.dev/  
**Phase 38 source fixes:** committed directly to main; the release metadata and report reflect the current audit state.

## Executive result

**Production readiness: NOT VERIFIED — deployment/browser checks blocked by execution-environment DNS resolution.**

The repository is reachable. The current main branch now contains Phase 38 fixes and release metadata (VERSION.txt and release-manifest.json both identify Phase 38.0). The Phase 37 duplication report remains present. The user-provided Chrome screenshots show the application JavaScript executing and displaying the Phase 34 error plus two Open-Meteo HTTP 429 responses. The browser screenshots are evidence from the user's browser; this audit environment still cannot independently resolve the production workers.dev hostname. That network restriction is not evidence that the public website is down.

The console evidence allowed the Phase 34 hero selector TypeError and missing active-route guards in Phase 24 and Phase 25 to be identified and corrected. The mobile web-app capability metadata was also updated. The service-worker cache version was advanced so clients can install the corrected app shell. After the initial fixes, the user supplied a Network screenshot showing one Open-Meteo forecast request returning HTTP 200 and no visible 429 rows. That screenshot also exposed duplicate direct requests from Phase 34 for resorts.json and resort-operations.json. Phase 34 was then updated to use the shared CJSnowData loader, and the service-worker cache was bumped again to Phase 38.1 so the final script change is not hidden by an already-installed Phase 38 cache. The final Phase 38.1 deployment and browser retest remain pending.

## 1. Repository and deployment verification

| Check | Status | Evidence / note |
|---|---|---|
| GitHub repository accessible | PASS | Repository metadata retrieved; default branch is `main`; repository is public. |
| Phase 37 latest source commit | PASS | Latest commit returned is `7ad55b046ccc30a0a0148244ca2578c29ab6d09e`. |
| Phase 38 release marker present | PASS | VERSION.txt and release-manifest.json now identify Phase 38.0. |
| Phase 37 audit report present | PASS | `PHASE37-DUPLICATION-AUDIT.md` exists on `main`. |
| Site loaded in user browser at screenshot time | PASS (user evidence) | Screenshots show application scripts executing and reporting runtime/network errors. URL bar is not visible, so the exact host is not independently confirmed by the image alone. |
| Deployed build matches commit `7ad55b0…` | NOT TESTED | No live response headers/body available to compare. |
| Cloudflare cache freshness | NOT TESTED | Requires successful live HTTP/browser requests or Cloudflare dashboard evidence. |
| Browser service-worker activation/update after Phase 38.1 cache bump | NOT TESTED | Requires actual browser runtime after Cloudflare publishes the final Phase 38.1 service-worker file. |
| GitHub Actions deployment/CI status | NOT TESTED | GitHub returned zero Actions workflow runs for `main`; no workflow result available. |

## 2. Route coverage

Static router map contains **30 route keys** and maps each to one or more primary section IDs. The legacy `mountain-notes` key intentionally shares the `phase31-crowd-log` target with `crowd-reports`.

| Check | Status | Result |
|---|---|---|
| 30 route keys present in router | PASS | 30 keys found. |
| Router target IDs exist in HTML | PASS | All target IDs checked against the document ID set. |
| Duplicate HTML IDs | PASS | 0 found in the inspected `index.html`. |
| Internal route links | PASS (static) | All distinct `?page=` links in the source are represented in the route map. |
| Legacy Mountain Notes alias | PASS (static) | Route key retained and points to combined journal section. |
| Actual route clicks/direct-load/back-forward in a browser | NOT TESTED | No deployed browser session available. |
| Per-route metadata updates after navigation | NOT TESTED | Router source sets title, description, canonical and Open Graph values; runtime transition not exercised. |

### Declared route keys

`home`, `activities`, `resorts`, `resort`, `snow-report`, `snow-intelligence`, `live-conditions`, `nearby-guide`, `trip-budget`, `mountain-notes`, `lift-status`, `trail-maps`, `map`, `compare`, `webcams`, `road-cameras`, `costs`, `trip-planner`, `smart-trip-planner`, `live-resort-conditions`, `winter-road-planner`, `snow-alerts`, `mobile-quality-audit`, `live-operations`, `snow-history`, `crowd-reports`, `itinerary-builder`, `resort-rankings`, `checklist`, `favourites`.

## 3. Desktop and mobile layout

| Viewport | Status | Result |
|---|---|---|
| Desktop 1920 × 1080 | NOT TESTED | No browser render available. |
| Laptop 1366 × 768 | NOT TESTED | No browser render available. |
| Tablet 768 × 1024 | NOT TESTED | No browser render available. |
| Mobile 390 × 844 | NOT TESTED | No browser render available. |
| Small mobile 360 × 800 | NOT TESTED | No browser render available. |
| CSS responsive and accessibility rules | PASS (static) | Stylesheet source contains responsive breakpoints, `:focus-visible`, reduced-motion and horizontal-overflow rules. |
| Actual touch, dropdown, modal, map and scroll behaviour | NOT TESTED | Requires runtime browser interaction. |

## 4. Functional coverage

| Feature group | Status | Reason |
|---|---|---|
| Resort directory, filters, profiles | NOT TESTED | Interactive runtime not available. |
| Snow outlook, weather and forecast pages | NOT TESTED | Live API requests not exercised. |
| Snow alerts and saved preferences | NOT TESTED | Browser storage/notification permission unavailable. |
| Crowd & Snow Journal; legacy-note migration | NOT TESTED | Requires browser localStorage and real user data. |
| Trip planner, budget and itinerary tools | NOT TESTED | Interactive forms and persistence not exercised. |
| Resort maps, trail maps and Leaflet controls | NOT TESTED | Browser and tile-network interaction not available. |
| Webcams, road cameras, external operator links | NOT TESTED | External link/network checks not available. |
| Lift status and live operations | NOT TESTED | Live operator/API interaction not exercised. |
| Import/export, print and local preferences | NOT TESTED | Browser file APIs and local storage not exercised. |

## 5. API, data and asset verification

| Check | Status | Result |
|---|---|---|
| Shared data loader exists | PASS | `shared-data.js` is present on `main`. |
| Loader exposes 5 static dataset functions | PASS (source) | Resorts, season, pricing, road cameras and operations. |
| Shared loader loaded before `app.js` | PASS (source) | Script order in `index.html` is correct. |
| Same-origin JS/CSS app-shell entries | PASS (static) | Every same-origin script and stylesheet linked in `index.html` is represented in service-worker `APP_SHELL`. |
| Shared loader included in service-worker shell | PASS | `shared-data.js` is listed. |
| Static JSON HTTP responses and schema parsing | NOT TESTED | Live HTTP requests unavailable; GitHub source records were not a substitute for production fetch tests. |
| Weather provider requests/fallbacks | NOT TESTED | External API access unavailable. |
| Leaflet library and map tiles | NOT TESTED | Runtime/network interaction unavailable. |
| Camera/operator external URLs | NOT TESTED | External endpoint checks unavailable. |
| Failed HTTP asset requests / 404, 403, 500 | NOT TESTED | No production network log available. |

## 6. Console and network

**Status: PARTIAL — user-provided console screenshots reviewed; network waterfall still NOT TESTED.**

### Errors and warnings visible in the screenshots

| Observation | Interpretation | Action |
|---|---|---|
| Uncaught TypeError: $(...).forEach is not a function at phase34.js:27:48, called by setupHero() | Confirmed code defect. The single-element querySelector helper does not return a collection with forEach(). | Fixed by using the existing $ querySelectorAll helper. |
| Open-Meteo HTTP 429 with daily forecast fields including temperature_2m_max | Rate-limited multi-resort forecast signature matches Smart Trip Planner (phase24.js). Its initializer previously checked only that the section existed, so it ran while hidden. | Added an active-route visibility guard before the request. |
| Open-Meteo HTTP 429 with hourly=snowfall,snow_depth | Rate-limited multi-resort forecast signature matches Live Resort Conditions (phase25.js). Its initializer also ran on unrelated routes. | Added an active-route visibility guard before the request. |
| Deprecated apple-mobile-web-app-capable meta warning | Browser recommends the standard mobile-web-app-capable declaration as well. | Added the standard meta declaration while retaining the Apple-specific declaration. |
| Banner not shown: beforeinstallprompt.preventDefault() called | Consistent with the site suppressing Chrome's automatic install banner and presenting its own Install guide button; the existing click handler calls prompt() after user interaction. This is not the uncaught application error. | No code change required for this custom-prompt flow. |

A later user Network screenshot shows no visible 429 response. It shows one Open-Meteo forecast request returning HTTP 200 (initiator `app.js:561`). The Phase 24 and Phase 25 request rows that had produced 429 responses are not present in this capture, which is consistent with the active-route guards working; this is user-supplied screenshot evidence, not a controlled test of every route.

That same screenshot exposed repeated static-data requests:
- `data/resorts.json` appeared three times: once from `shared-data.js` and twice from direct Phase 34 fetches.
- `data/resort-operations.json` appeared once from a direct Phase 34 fetch.
- Pricing, seasonal and road-camera JSON requests appeared once through `shared-data.js`.

**Correction:** Phase 34 now uses `CJSnowData.resorts()` and `CJSnowData.operations()` for those datasets, so it shares the in-document promise cache with the existing application modules. The service-worker cache was bumped to `toyama-central-snow-guide-phase38-1-shared-data-dedupe` after this last JavaScript change.

**Follow-up user Network screenshot — PASS:** The next screenshot shows exactly one request each for all five shared JSON datasets, every response is HTTP 200, and every request initiator is `shared-data.js:13`. Reported request times are 35 ms (resorts), 34 ms (pricing), 32 ms (season), 31 ms (road cameras) and 26 ms (operations). No Phase 34 direct-fetch initiators or duplicate rows are visible. This is direct browser evidence that the shared static-data deduplication is working in the tested page session.

These per-request times describe that screenshot only; they are not a complete performance audit or controlled benchmark. The screenshot does not show the service-worker version or the full page request waterfall.

## 7. Performance

**Status: NOT TESTED — no trustworthy live measurements.** No Lighthouse, Core Web Vitals, First Contentful Paint, Largest Contentful Paint, Interaction to Next Paint, Cumulative Layout Shift, transfer size or request waterfall was obtained. These values are not estimated or invented.

Source observations only:
- `index.html` references Leaflet 1.9.4 from unpkg and Google Fonts externally.
- The homepage hero uses one high-priority image and lazy loading on subsequent slides/content photos.
- Stylesheet and script source sizes do not establish real network or rendering performance.

## 8. Accessibility and SEO

| Check | Status | Result |
|---|---|---|
| Duplicate IDs in `index.html` | PASS | 0 duplicates. |
| Base HTML image alt attributes | PASS | 13 image tags inspected; 0 missing `alt`. Runtime-injected images not assessed. |
| Skip-to-content link | PASS (source) | Link to `#main-content` present; main target exists. |
| Main navigation landmark label | PASS (source) | `aria-label="Main navigation"` present. |
| Reduced-motion CSS | PASS (source) | `prefers-reduced-motion` rule exists. |
| Visible keyboard focus CSS | PASS (source) | `:focus-visible` rule exists. |
| Actual keyboard-only navigation and focus order | NOT TESTED | Requires browser interaction. |
| Colour contrast and zoom/reflow | NOT TESTED | Computed rendering unavailable. |
| Dynamic title/description/canonical/OG logic | PASS (source) | Route controller contains updates for all 30 route keys and alias canonicalisation. Runtime values not exercised. |
| `robots.txt` in repository root | NOT FOUND | No root file. |
| `sitemap.xml` in repository root | NOT FOUND | No root file. |

The absence of these two files is recorded as an SEO follow-up, not proof that Cloudflare or another layer does not serve them.

## 9. Defects corrected

The following targeted source changes were committed to main based on the screenshots and source trace:

1. **Phase 34 hero crash:** changed the collection iteration in setupHero() from the single-element query helper to the existing querySelectorAll helper.
2. **Phase 24 unnecessary forecast calls:** Smart Trip Planner now initialises only when that route is visible (display is not none and aria-hidden is not true).
3. **Phase 25 unnecessary forecast calls:** Live Resort Conditions now uses the same active-route guard.
4. **PWA metadata warning:** added the standard mobile-web-app-capable meta declaration.
5. **Stale app shell prevention:** advanced the service-worker cache first for Phase 38 fixes, then to toyama-central-snow-guide-phase38-1-shared-data-dedupe after the Phase 34 data-loader change, so the last source correction receives a new cache identity.
6. **Duplicate static data requests:** changed Phase 34 to use CJSnowData.resorts() and CJSnowData.operations() instead of direct fetch() calls, allowing concurrent requests to share the existing document-scoped cache.
7. Updated VERSION.txt and release-manifest.json to Phase 38.1 and recorded the screenshot findings.

The Phase 24 and Phase 25 fixes retain the Open-Meteo provider and all feature functionality; they stop those two multi-resort forecasts from firing on routes where their dashboards are hidden. The later user screenshot shows one Open-Meteo request returning HTTP 200 and no visible 429 rows. The final Phase 34 duplicate-request fix has not yet been retested after the Phase 38.1 deployment.

## 10. Remaining blockers and next checks

1. Confirm the service worker is active with cache name toyama-central-snow-guide-phase38-1-shared-data-dedupe in Application → Cache Storage/Service Workers; do not clear local storage.
2. Check Console for the missing forEach TypeError and verify there are no Open-Meteo 429 responses when opening routes that do not require those forecasts.
3. In Network, enable Preserve log and inspect Fetch/XHR while opening Snow Outlook, Smart Trip Planner and Live Resort Conditions. Verify forecast requests happen only for the active feature and return successful responses; record status, timing, transfer size and cache headers.
4. Run all 30 route keys on desktop and mobile, including direct URL entry, browser back/forward, legacy alias, keyboard access, maps and local-storage tools.
5. Capture Lighthouse reports for mobile and desktop and a real request waterfall. Do not treat lab scores as field Core Web Vitals.
6. Add or verify robots.txt and sitemap.xml endpoints if search indexing is intended, then check their deployed responses.

## 11. Final status

**Phase 38.1 source fixes and shared-data behaviour are verified in the supplied browser screenshots, but Phase 38 is not yet accepted as fully production-ready.** The initial hero TypeError and two forecast 429 responses were identified and source-corrected. A later request capture showed a forecast returning HTTP 200 with no visible 429 rows. The latest screenshot confirms that all five shared static datasets are each requested exactly once, return HTTP 200 and are initiated by shared-data.js. Full 30-route coverage, desktop/mobile layout checks, end-to-end feature interactions, service-worker cache-version confirmation, a complete network waterfall, accessibility interaction tests and measured performance remain outstanding.
