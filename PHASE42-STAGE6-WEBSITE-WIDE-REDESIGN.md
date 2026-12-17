# Phase 42 — Stage 6: Complete Website-Wide Destination Page Redesign

**Project:** Toyama Central Snow Guide  
**Repository:** `rahulsaini250516-coder/central-japan-snow-guide`  
**Branch:** `main`  
**Date:** 17 December 2026

## Objective

Create a consistent premium Alpine Editorial entry experience for the website's dedicated destination, weather, intelligence, camera, road, cost, planning, reporting and utility pages. This stage deliberately leaves the homepage and the individual resort profile page unchanged; Stage 3 and Stage 5 already own those experiences.

## Routed views included

The Stage 6 page-intro system covers 28 routed views (including the legacy `mountain-notes` alias): activities, resorts, snow report, snow intelligence, live conditions, nearby guide, trip budget, mountain notes, lift status, trail maps, map, compare, webcams, road cameras, costs, trip planner, smart trip planner, live resort conditions, winter road planner, snow alerts, mobile quality audit, live operations, snow history, crowd reports, itinerary builder, resort rankings, checklist and favourites.

The home route remains the Stage 3 homepage. The `resort` route remains the Stage 5 individual resort profile.

## Implemented changes

- Added a route-aware editorial page masthead with a page-specific title, short description, breadcrumb and image selected from existing checked-in slideshow assets.
- Added consistent top-level navigation actions to the resort directory, snow intelligence and trip planner.
- Added a guide coverage reference for the existing 37 resort guides and nine prefectures.
- Added a common presentation layer for shared page headings, forms, focus states, status/trust notes, summary cards and responsive data layouts.
- Added mobile-specific header composition and summary/grid adjustments.
- Added reduced-motion handling for the new interaction transitions.
- Added Japanese text translations for the new masthead content to the existing language dictionary.
- Added Stage 6 files to the offline app shell and advanced the service-worker cache name.

## Design and functionality preservation

- Existing static HTML/CSS/JavaScript architecture remains.
- Existing query-string route controller remains.
- Existing page content sections and page descriptions remain.
- Existing 37 resort records and 30 route keys remain.
- Leaflet maps, Open-Meteo data, webcam links, road-camera links, pricing, historical data, local notes, favourites, itinerary, checklist and comparison functions are not replaced.
- Homepage hero and homepage composition are not modified.
- Individual resort profile layout is not modified.
- No dependency, build step, framework, or deployment configuration is introduced.
- Existing local image assets are reused; no destination-specific photographic claim is added to the editorial masthead.

## Files changed

- `index.html` — Stage 6 CSS and script references.
- `app.js` — Japanese translations for Stage 6 masthead content.
- `phase42-stage6.js` — route metadata and editorial masthead injection.
- `phase42-stage6.css` — common page presentation and responsive styles.
- `service-worker.js` — new app-shell assets and cache revision.
- `VERSION.txt`, `README.md`, `release-manifest.json` — release notes and status.
- `PHASE42-STAGE6-WEBSITE-WIDE-REDESIGN.md` — this report.

## Verification boundaries

The source changes can be syntax-checked and re-fetched from GitHub. A live browser is not attached to this repository workflow; therefore actual desktop/mobile visual rendering, page-by-page interaction testing, language-toggle behaviour in a real browser, console/network checks and production Cloudflare deployment are not claimed as passed. Those checks remain necessary after deployment.

## Status

**Stage 6 source implementation committed to `main`.** Browser and Cloudflare production QA remain outstanding.
