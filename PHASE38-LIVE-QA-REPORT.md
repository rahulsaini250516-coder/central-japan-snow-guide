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

The console evidence allowed the Phase 34 hero selector TypeError and missing active-route guards in Phase 24 and Phase 25 to be identified and corrected. The mobile web-app capability metadata was also updated. The service-worker cache version was advanced so clients can install the corrected app shell. Production behaviour after these commits still requires a browser retest.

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
| Browser service-worker activation/update after Phase 38 cache bump | NOT TESTED | Requires actual browser runtime after Cloudflare publishes the new service-worker file. |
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

A subsequent user Network screenshot shows the production page rendering, with two requests still failing as HTTP 429. The request initiators are `phase24.js:66` and `phase25.js:44`, consistent with the Smart Trip Planner and Live Resort Conditions multi-resort forecast calls. The page shown is the homepage, where both calls should remain inactive after the Phase 38 visibility-guard fix. This means the expected reduction has not yet been verified in the browser; the most likely unresolved possibility is that the tab is still executing an older JavaScript/service-worker cache or the latest Cloudflare deployment has not become active. The screenshot shows multiple cached/service-worker-served assets, but does not expose each JavaScript response body, so this is a hypothesis rather than a confirmed cause. The screenshot also shows 96 of 175 requests, 151 kB / 1,279 kB transferred, and 3.63 s finish time; these are one DevTools session's counts/timing, not a controlled performance benchmark. The screenshot does not establish successful Open-Meteo responses or the entire request waterfall.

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
5. **Stale app shell prevention:** advanced the service-worker cache to toyama-central-snow-guide-phase38-live-qa-fixes so a new install/update uses the corrected Phase 38 files.
6. Updated VERSION.txt and release-manifest.json to Phase 38.0 and recorded the screenshot findings.

The Phase 24 and Phase 25 fixes retain the Open-Meteo provider and all feature functionality; they stop those two multi-resort forecasts from firing on routes where their dashboards are hidden. The two 429 responses have not yet been retested after deployment, so the source fix is confirmed but resolution at runtime is not yet proven.

## 10. Remaining blockers and next checks

1. After Cloudflare publishes the Phase 38 commits, hard-refresh the production page with DevTools open and confirm phase34.js, phase24.js, phase25.js and the service-worker files are the updated versions.
2. Check Console for the missing forEach TypeError and check whether the two Open-Meteo 429 errors have stopped on the home page and unrelated routes.
3. In Network, enable Preserve log, clear the request list, reload, and inspect Fetch/XHR and JS. Confirm page-specific weather requests occur only on their matching routes; capture status, timing, transfer size and cache headers.
4. Run all 30 route keys on desktop and mobile, including direct URL entry, browser back/forward, legacy alias, keyboard access, maps and local-storage tools.
5. Capture Lighthouse reports for mobile and desktop and a real request waterfall. Do not treat lab scores as field Core Web Vitals.
6. Add or verify robots.txt and sitemap.xml endpoints if search indexing is intended, then check their deployed responses.

## 11. Final status

**Phase 38 is partially completed and remains NOT accepted as production-ready.** The user screenshots confirmed at least one runtime JavaScript error and two rate-limited weather responses; the corresponding source causes have been corrected and committed. Repository/source evidence passes where stated. The homepage is rendering in the user's browser, but the subsequent Network screenshot still contains two Open-Meteo HTTP 429 responses. The corrected source is present on `main`, yet deployed JavaScript/service-worker freshness and API recovery remain unconfirmed. Route interactions, device rendering, full network waterfall, service-worker activation and measured performance still require further verification.
