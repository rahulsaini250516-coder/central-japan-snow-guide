# Phase 37 — Website-wide Duplication Audit & Content Optimisation

**Project:** Toyama Central Snow Guide  
**Repository:** `rahulsaini250516-coder/central-japan-snow-guide`  
**Branch:** `main`  
**Audit date:** 17 December 2026  
**Scope:** Repository source, route map, section inventory, static data-loading patterns, page metadata and service-worker wiring.

## 1. Audit coverage

The existing site is a static HTML/CSS/JavaScript application with query-parameter routing. The audit inspected all **30 declared `?page=` route keys**, their mapped sections and the page-level source modules.

| Measure | Result |
|---|---:|
| Declared route keys inspected | 30 |
| Distinct content views | 29 |
| Primary content sections in `main` | 38 |
| Route-to-section mappings without a target | 0 |
| Duplicate section IDs | 0 |
| Duplicate HTML element IDs | 0 |
| Invalid internal `?page=` links in the source | 0 |
| Route-specific metadata descriptions | 30 |
| Distinct route descriptions | 30 |

The count of 29 distinct content views is intentional: the historic `?page=mountain-notes` route is retained as an alias for the consolidated `?page=crowd-reports` view.

## 2. Route and page-purpose inventory

| Route | Primary purpose |
|---|---|
| `home` | Regional overview, featured destinations and entry points |
| `activities` | Activity discovery and destination filtering |
| `resorts` | Searchable 37-resort directory |
| `resort` | One resort's detailed profile |
| `snow-report` | Selected-resort hourly and seven-day forecast |
| `snow-intelligence` | Regional model snowfall comparison |
| `live-conditions` | Regional model-weather comparison |
| `nearby-guide` | Map-provider searches for nearby facilities |
| `trip-budget` | Multi-day trip budget and assumptions |
| `mountain-notes` | Legacy URL alias to the combined observation journal |
| `lift-status` | Official operator links for lift and slope information |
| `trail-maps` | Resort map discovery and sourced mountain-scale details |
| `map` | Regional resort-location map |
| `compare` | Side-by-side comparison and directory-data recommendations |
| `webcams` | Resort camera links and supported previews |
| `road-cameras` | Official regional road-camera portals |
| `costs` | Published ticket and rental price references |
| `trip-planner` | Single-day trip planning |
| `smart-trip-planner` | Date-specific resort matching |
| `live-resort-conditions` | Resort weather alongside dated operator snapshots |
| `winter-road-planner` | Route hand-off and official winter-road sources |
| `snow-alerts` | Browser-local snowfall and wind watchlist |
| `mobile-quality-audit` | Current-viewport quality checks |
| `live-operations` | Dated lift-operation and reported snow snapshots |
| `snow-history` | Historical model/reanalysis charts |
| `crowd-reports` | Combined crowd, snow-surface and queue journal |
| `itinerary-builder` | Multi-day itinerary creation |
| `resort-rankings` | Transparent preference-fit ranking |
| `checklist` | Browser-saved winter preparation checklist |
| `favourites` | Browser-local saved resort list |

## 3. Duplication findings and corrections

### DUP-01 — overlapping private observation experiences

**Finding:** The older Mountain Notes view and the Crowd & Queue Reports view both collected personal resort observations. Their fields substantially overlapped: crowd level, lift queue and notes. The older view additionally recorded snow feel, while the newer view supported observation timestamps and JSON exchange.

**Correction:** The two experiences are now one **Crowd & Snow Journal** at `?page=crowd-reports`. The unified form records resort, crowd level, snow surface, queue minutes, Japan-time observation time and notes. Local history, import and export remain in the combined journal.

**Data preservation:** On first opening the combined journal in a browser, its loader migrates records from the legacy local-storage key `cjsnow-personal-mountain-notes-v1`. Existing identifiers are namespaced to avoid colliding with current reports. The original key is deliberately not deleted; it remains a local backup. The migration is implemented in source but could not be executed against the owner's browser storage from this environment.

**Route preservation:** `?page=mountain-notes` remains valid and opens the combined journal. Its canonical URL points to `?page=crowd-reports`.

### DUP-02 — navigation taxonomy and repeated entry points

**Finding:** The previous top navigation exposed similarly named condition links, while the long Explore menu mixed discovery, forecasts, trip tools and personal utilities in one list. The ticket-budget destination was also linked as a separate menu item as well as the prominent cost-estimate action.

**Correction:** The primary navigation now prioritises Resorts, Snow Outlook, Live Reports and Plan a Trip. The Explore menu groups the remaining destinations under **Discover**, **Snow & Conditions**, **Trip Planning** and **My Guide**. The duplicate menu entry for the ticket-budget CTA and the redundant top-level Conditions entry were removed. Their destinations remain reachable through the grouped menu or the cost CTA.

### DUP-03 — repeated requests for the same static datasets

**Finding:** Multiple page modules independently fetched the same static resort, season, pricing, road-camera and operations JSON files.

**Correction:** Added `shared-data.js`, which caches the in-flight/resolved request promise by URL for the current document. If a request fails, that URL is evicted so a later attempt can retry. Fourteen existing application/page modules now use the shared loader.

**Shared files:**
- `data/resorts.json`
- `data/resort-season.json`
- `data/resort-pricing.json`
- `data/road-cameras.json`
- `data/resort-operations.json`

The original JSON files and their schemas remain unchanged. The service-worker cache version was advanced and `shared-data.js` was added to its app shell.

## 4. Similar information deliberately retained

Not every similar panel is a duplicate. The following views support different user decisions, scopes or data windows and were retained:

- The homepage snow summary is a short regional preview; Snow Intelligence is the sortable multi-resort comparison.
- The selected-resort forecast, regional weather dashboard, resort condition monitor, snow alerts and historical snow chart use different time windows, variables or decision tasks.
- Lift-status links provide the operator destination; the operations dashboard shows dated source snapshots where available. A source link is not a live lift feed.
- The regional resort map, activity-filtered map, schematic trail-map pilot and resort detail map serve different discovery/navigation contexts.
- The resort directory card, weather card and operations record are context-specific views, not interchangeable copies of one card.

No generic visual card component was forced across these distinct layouts. The source already has one primary resort-directory card renderer in `app.js`; other cards represent separate data tasks.

## 5. Shared-data and live-data policy

Only common static JSON request handling was consolidated. The existing Open-Meteo forecast, ensemble and historical archive requests were not replaced or merged. They use different endpoints, variable sets, date windows and refresh interactions. Resort operation and snow-depth fields remain attributed to their existing source records; no new live status is inferred.

No resort names, locations, photo records, seasonal entries or price values were changed by this audit.

## 6. SEO and route consistency

- The existing query-route controller now sets a route-specific page title and meta description.
- Thirty route descriptions are distinct. The legacy journal alias intentionally shares the combined journal title and canonical destination.
- Canonical URLs use the existing query-route form; the legacy alias canonicalises to `?page=crowd-reports`.
- Open Graph title, description and URL are updated with the current route.
- Individual resort profiles retain their `?page=resort&id=...` canonical URL and set the title/description using the selected resort name and location.
- No route was removed from the router. No duplicate HTML IDs or broken page-query links were found in source inspection.

## 7. Verification performed

| Check | Result |
|---|---|
| All 30 declared route keys inspected | PASS |
| Every route's mapped section exists | PASS |
| All 38 primary sections inventoried | PASS |
| Duplicate HTML IDs | 0 found |
| Duplicate section IDs | 0 found |
| Invalid internal page-query links | 0 found |
| Route descriptions | 30 / 30 unique |
| Shared loader included before page modules | PASS |
| Shared loader present in service-worker app shell | PASS |
| Static data consumers updated | 14 modules |
| JavaScript syntax compilation | PASS for 17 JS files and the inline route script |
| Existing static JSON files changed | No |
| External API endpoint definitions changed | No |
| Browser-local migration executed against real user storage | Not accessible here |

## 8. Remaining issues and limitations

**Production browser QA has not been performed.** This environment has no interactive browser session and cannot reliably retrieve the supplied production host. Therefore it has not verified:

- Real desktop, tablet or mobile rendering of the updated navigation and journal.
- Actual clicks through every deployed route.
- Browser-console errors, third-party network failures or Leaflet interactions.
- Service-worker update/activation and offline behavior after deployment.
- The legacy-note migration against existing data in the owner's browser.

The deployed site should be checked after the repository's existing Cloudflare deployment publishes the new commit. These limitations are not evidence that the website is down or that its live APIs are failing.

## 9. Final change summary

| Requested output | Phase 37 result |
|---|---|
| Total pages inspected | 30 route keys / 29 distinct views |
| Duplicate experiences identified | 1 overlapping observation-page pair |
| Duplicate experiences consolidated | 1 |
| Repeated data-fetch implementations centralised | 14 consumers use 1 shared loader |
| Shared UI components newly extracted | 0; no safe common visual component boundary was found |
| Static data files consolidated | 5 shared request paths; source files retained |
| Redundant navigation entry points removed/reorganised | Yes |
| Route-specific SEO metadata | 30 descriptions, canonical and Open Graph updates |
| Existing route keys and live API definitions | Preserved |
| Repository/source checks | PASS |
| Production browser/mobile verification | NOT TESTED |
