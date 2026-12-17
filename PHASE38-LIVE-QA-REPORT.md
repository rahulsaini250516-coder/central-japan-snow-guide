# Phase 38 — Live Website QA, Performance & Deployment Verification

**Project:** Toyama Central Snow Guide  
**Repository:** `rahulsaini250516-coder/central-japan-snow-guide`  
**Branch:** `main`  
**Audit date:** 17 December 2026  
**Production URL:** https://central-japan-snow-guide.rahulsaini-250516.workers.dev/  
**Latest source commit observed before this report:** `7ad55b046ccc30a0a0148244ca2578c29ab6d09e`

## Executive result

**Production readiness: NOT VERIFIED — deployment/browser checks blocked by execution-environment DNS resolution.**

The repository is reachable and the current `main` branch contains the Phase 37 release marker, Phase 37 audit report, shared data loader and updated service-worker cache name. Source-level structure checks passed for the examined files. The production `workers.dev` hostname could not be resolved by the network available to this audit environment (`Temporary failure in name resolution`); the web retrieval service also could not open it. This is not evidence that the public website is down. It means the deployed build and runtime cannot be certified from this session.

No application source changes were made in Phase 38 because no reproducible runtime defect was observable. A report-only commit was added to document evidence and test limitations.

## 1. Repository and deployment verification

| Check | Status | Evidence / note |
|---|---|---|
| GitHub repository accessible | PASS | Repository metadata retrieved; default branch is `main`; repository is public. |
| Phase 37 latest source commit | PASS | Latest commit returned is `7ad55b046ccc30a0a0148244ca2578c29ab6d09e`. |
| Phase 37 release marker present | PASS | `VERSION.txt` says Phase 37.0; `release-manifest.json` says `37.0`. |
| Phase 37 audit report present | PASS | `PHASE37-DUPLICATION-AUDIT.md` exists on `main`. |
| Published site accessible from this environment | NOT TESTED | DNS resolution failed before HTTP request; browser retrieval tool could not open the URL. Does not establish public outage. |
| Deployed build matches commit `7ad55b0…` | NOT TESTED | No live response headers/body available to compare. |
| Cloudflare cache freshness | NOT TESTED | Requires successful live HTTP/browser requests or Cloudflare dashboard evidence. |
| Browser service-worker activation/update | NOT TESTED | Requires actual browser runtime on the deployed host. |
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

**Status: NOT TESTED.** No production browser console or network panel was available. No claim is made that the deployed site has zero JavaScript errors or HTTP failures.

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

No production defect could be reproduced because the production hostname could not be resolved in this audit environment. Therefore **no application code was changed**. The only repository change in Phase 38 is this QA evidence report.

## 10. Remaining blockers and next checks

1. Open the production URL from a normal browser in Japan and confirm it loads. If it loads, capture the browser DevTools Console and Network output after a hard refresh.
2. Confirm the deployed HTML contains the Phase 37 route metadata code and references `shared-data.js`; compare with the `main` source revision above.
3. Run the route inventory across all 30 keys on desktop and mobile, including direct URL entry and browser back/forward.
4. Exercise the feature groups listed in Section 4, paying particular attention to storage migration, maps, forecasts and import/export.
5. Capture a Lighthouse report for mobile and desktop plus a real request waterfall. Do not use lab estimates as substitutes for field Core Web Vitals.
6. Add or verify sitemap/robots endpoints if search indexing is intended, and check their deployed HTTP responses.

## 11. Final status

**Phase 38 is partially completed at source/repository level, but NOT accepted as production-ready.** Repository and static checks passed where stated. Production accessibility, deployment commit verification, live routes, device rendering, functional interactions, network errors, service-worker runtime, API results and measured performance remain unverified due DNS/network restrictions in the audit environment.
