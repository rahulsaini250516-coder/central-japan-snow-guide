# Phase 65 — YUKITERRA Interactive Lift & Piste Explorer

## Purpose
Add a searchable feature explorer connected to the existing Phase 41 MapLibre / Leaflet mountain map. The explorer lists community-mapped downhill pistes and aerialways for the currently selected resort and highlights a selected feature on the map.

## User experience
- Resort selector synchronises with the existing mountain map.
- Switch between mapped pistes and lifts/cableways.
- Search by feature name, reference or OpenStreetMap element ID.
- Piste rows show OSM-tagged difficulty and approximate geometry length.
- Lift rows show mapped aerialway type and approximate geometry length.
- Selecting a row opens the existing feature inspector and highlights the feature on the mountain map.
- Operator map link appears when Phase 64 has a curated operator reference for that resort.

## Data integrity
- Geometry and feature tags are OpenStreetMap community mapping, not operator-certified.
- Approximate lengths are calculated from mapped geometry and are not operator-published distances.
- Operator references are displayed separately; no automatic match between OSM lines and operator piste drawings is claimed.
- Missing OSM features are not evidence that a real piste or lift does not exist.
- No live lift status, open/closed state, route safety, or official run difficulty is inferred.

## Integration
- Phase 41 exposes a read-only snapshot and feature-selection method through `window.P41TrailMap`.
- Phase 41 emits `yukiterra:piste-network` when the selected resort's OSM collection changes.
- Phase 65 mounts above the existing 3D Mountain Explorer, leaving the existing map, terrain controls, elevation profile and Phase 64 operator reference panel intact.
- Service worker cache version is advanced.

## Validation performed
- JavaScript syntax validation for Phase 41 and Phase 65.
- JSON validation for the existing resort and operator map datasets.
- Integration checks for the page assets and service-worker cache list.
- No live browser QA or Cloudflare deployment is claimed.
