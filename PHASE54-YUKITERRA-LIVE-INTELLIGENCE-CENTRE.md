# Phase 54 — YUKITERRA LIVE: Complete Intelligence Centre Transformation

**Project:** YUKITERRA JAPAN  
**Branch:** `phase-54-yukiterra-live-intelligence-centre`  
**Base:** `phase-53-1-multi-resort-validation`  
**Status:** Implemented in source; Cloudflare preview and live upstream QA pending.

## Objective
Turn the previous scattered weather, resort-status, road and snow-alert tools into one dedicated mountain intelligence centre. Preserve the existing forecast and My Snow Alerts features rather than creating duplicate systems.

## Experience delivered

### Main intelligence centre
- Added a dedicated `?page=live-intelligence` route and a prominent YUKITERRA LIVE item in the Snow & Conditions navigation.
- Dashboard summary shows recent JMA winter bulletins, forecast snowfall watch candidates, dated resort snapshots and news/event discovery counts.
- Added prefecture and information-category filters.
- Added a combined timeline for official bulletins, forecast thresholds, dated resort snapshots and news headlines.
- Added a manual refresh control and a 15-minute refresh while the page remains visible.

### Official warnings — JMA
- Added a Cloudflare Worker endpoint that reads the JMA high-frequency extra-information Atom feed.
- Parses recent warning-related XML entries and exposes bulletin title, issue time, area/prefecture, warning kind, summary and original XML URL.
- Snow-related categories include heavy snow, snowstorm, strong wind, avalanche, snow accretion and low temperature where named in the incoming bulletin.
- Links directly to the JMA current warning table and XML feed documentation.
- Critical wording is present: the high-frequency feed contains recent incoming bulletins (at least the last ten minutes); an empty recent feed is not an all-clear or a complete active-warning registry.

### Forecast-based snow watch
- Reuses the existing 37-resort directory and Open-Meteo multi-location forecast.
- Displays the top next-24-hour snowfall outlook by resort.
- YUKITERRA guide thresholds are 10 cm+ (watch) and 20 cm+ (significant outlook).
- Clearly labelled as model estimates, not JMA warning levels, measured snowfall or resort-operation determinations.

### Resort operations snapshots
- Reuses `data/resort-operations.json`.
- Displays only dated snapshots with source name, source time and link.
- Unknown/missing data is not interpreted as open or closed.
- Snapshot display is separate from live forecast and JMA warning areas.

### Road and travel sources
- Added direct external links to NEXCO Central Japan traffic information, Drive Traffic and NEXCO winter-road guidance.
- The cards are explicitly external services; the page does not claim to import or continuously monitor every prefectural road or local closure.

### News and event discovery
- Added Cloudflare Worker RSS endpoints using Google News RSS discovery queries in Japanese and English.
- Publisher name and article publication time are displayed when available.
- News discovery is not an official warning service. Event publication time is not treated as the actual event date; visitors are directed to verify event details with the original organiser.

### Personal alerts
- The page links into the existing Phase 27 My Snow Alerts module and includes that module in the YUKITERRA LIVE route.
- Existing browser-local watchlist, forecast thresholds and notification-permission behavior are reused.
- No server-side push delivery or background alert guarantee is claimed.

## Architecture
- Added `_worker.js` with endpoints:
  - `/api/live/health`
  - `/api/live/jma`
  - `/api/live/news`
  - `/api/live/events`
- Updated `wrangler.jsonc` to run the Worker before requests matching `/api/live/*`, with static files served through the existing assets directory binding.
- Added `_worker.js` to `.assetsignore` so the Worker entrypoint is not published as a public static asset.
- Updated `service-worker.js` cache version and precached Phase 54 CSS/JS. Live API requests bypass the cache-first path so old bulletins are not retained indefinitely by the service worker.
- No additional software, dependency, database or external account was added.

## Source and trust policy
| Information | Provider | Meaning shown in UI |
|---|---|---|
| Official warnings | JMA high-frequency XML pull feed | Recent official bulletin, not full active registry |
| Current warning reference | JMA active warning table | Official current status at JMA |
| Snowfall | Open-Meteo Forecast API | Model estimate at resort coordinates |
| Lift/snow operations | Existing dated operations JSON | Point-in-time source snapshot |
| Road conditions | NEXCO / Drive Traffic links | External official traffic service |
| News/events | Google News RSS | Aggregated discovery; verify publisher/organiser |

## Source validation
| Check | Result |
|---|---|
| Worker JavaScript syntax | PASS |
| Dashboard JavaScript syntax | PASS |
| Phase 54 CSS brace balance | PASS |
| JMA Atom entry parser sample | PASS |
| JMA warning XML sample (area, type, issue time) | PASS |
| RSS news parser sample | PASS |
| Wrangler JSON configuration parses | PASS |
| Worker route and assets binding configured | PASS |
| Worker entrypoint excluded from public assets | PASS |
| Dashboard route/navigation/stylesheet/script wiring | PASS |
| Service-worker version, precache and API bypass | PASS |
| Real Cloudflare Worker deployment | PENDING |
| JMA live endpoint fetch in deployed Worker | PENDING |
| Google News RSS fetch in deployed Worker | PENDING |
| Open-Meteo browser request with all 37 coordinates | PENDING |
| Browser notifications and watchlist regression | PENDING |
| Desktop/mobile visual and interaction QA | PENDING |

## Operational limitations
- Live feeds refresh on demand and every 15 minutes while the dashboard tab is visible. This is not continuous streaming or a background push service.
- The JMA high-frequency feed is a recent incoming-bulletin stream. The official JMA warning table remains the definitive current reference.
- Snowfall alerts are forecast-model thresholds, not official disaster warnings or lift closures.
- Dated lift snapshots can become stale. Their original observation time remains visible.
- Google News is used only for discovery. Publisher articles and event organisers remain the authoritative sources for their content.
- Road conditions are opened through official external providers; not every local road is covered by expressway traffic services.

## Release gate
The dashboard source is implemented and source-tested. Do not merge to production until Cloudflare successfully builds the Worker with static assets, the four API endpoints are tested in the preview, and desktop/mobile checks confirm the dashboard, existing weather page, Phase 27 My Snow Alerts and other site routes still work.
