# Phase 42 — Stage 5: Resort Discovery & Resort Profile Redesign

**Project:** Toyama Central Snow Guide  
**Repository:** `rahulsaini250516-coder/central-japan-snow-guide`  
**Branch:** `main`  
**Date:** 17 December 2026

## Resort directory changes

- Added resort sort modes: guide order, name A–Z, prefecture, highest recorded summit, largest recorded vertical drop, most recorded courses and most recorded lifts.
- Missing numeric fields sort after recorded values and are never treated as zero.
- Added a Saved filter to the existing region quick-filter row.
- Kept existing free-text search, prefecture filter, riding-level filter, region filters, activity filters, compare controls and load-more behaviour.
- Reworked directory cards to show area/prefecture, resort region, available riding levels and tags, and up to three recorded mountain facts.
- Added an explicit full-profile action on each card.
- Kept the existing quick-view modal and its actions.
- Added accessible pressed states for quick filters and saved buttons.

## Individual resort profile changes

- Added a mountain-at-a-glance strip for summit elevation, vertical drop, course count and lift count.
- Unknown figures are labelled "Not recorded"; no values are inferred.
- Added an Explore more section with up to three other resorts, prioritising the same prefecture and then the same region.
- Added a profile anchor link for the related-resort section.
- Related directory visuals are labelled as illustrative listing visuals. They are not claimed to be documentary photographs or live conditions.

## Existing data coverage

| Recorded field | Resorts with a value |
|---|---:|
| Summit elevation | 27 / 37 |
| Vertical drop | 31 / 37 |
| Course count | 30 / 37 |
| Lift count | 31 / 37 |

These coverage counts were calculated from the current `data/resorts.json`; they are not claims that the underlying values were independently revalidated during this stage.

## Files changed

- `index.html` — resort filter, sort control and Stage 5 stylesheet reference.
- `app.js` — saved filter, sorting, richer directory cards and accessible filter state.
- `phase22.js` — profile metrics and related-resort navigation.
- `phase42-stage5.css` — new editorial directory/profile presentation layer.
- `service-worker.js` — new cache revision and Stage 5 app-shell assets.
- `VERSION.txt`, `README.md`, `release-manifest.json` — release notes and verification boundaries.
- `PHASE42-STAGE5-RESORT-REDESIGN.md` — this implementation report.

## Preservation

- Resort data JSON was not modified.
- Existing filters, compare and favourite functions remain.
- Modal quick view remains.
- Individual profile Open-Meteo weather integration remains.
- Seasonal, ticket, webcam, map, trail-map and official-source sections remain.
- No map, forecast or deployment provider was replaced.
- No new dependency or build process was introduced.

## Verification boundaries

Changes are committed and re-fetched from GitHub. This environment does not provide a live browser session to test visual rendering, keyboard/mobile touch behaviour, or production Cloudflare deployment. Related local images were not individually visually authenticated in this stage; the UI labels them as directory visuals and directs visitors to confirm destination details with the operator.

**Status:** Stage 5 source implementation committed to `main`. Production visual QA remains outstanding.
