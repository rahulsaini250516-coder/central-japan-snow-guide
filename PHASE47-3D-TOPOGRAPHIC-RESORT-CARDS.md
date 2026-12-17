# PHASE 47 — 3D TOPOGRAPHIC PREVIEWS ON ALL RESORT CARDS

## Objective
Add a compact 3D-style topographic trail-map preview to every resort discovery card while retaining the existing destination photography, resort facts, comparison/favourite actions, full 3D map engine and official trail-map links.

## Implementation
- Reuse the Phase 41 MapLibre terrain-preview renderer, OpenTopoMap overlay, Mapzen/AWS DEM hillshade and OpenStreetMap community-mapped piste/lift geometry.
- Add a compact preview to every card rendered in `#resortGrid`; the existing nine-card initial page and dynamically loaded cards are both covered by a MutationObserver.
- Keep preview instances unique even when the same resort also appears in the trail-map library. The underlying resort ID remains separate from the per-card preview key.
- Keep previews lazy and GPU-bounded: only cards near the viewport are mounted; off-screen WebGL/Leaflet maps are disposed; at most three previews are retained and two are initialised concurrently.
- Provide an explicit “Explore mountain map” action that opens the existing full-size Phase 41 map at the selected resort.
- Preserve fallback behaviour when WebGL/DEM is unavailable and label 2D or unavailable states honestly.
- Preserve the photo carousel, resort card layout, statistics, favourites, compare controls and all 37 resort records.

## Data integrity
Piste and lift lines are shown only when present in community OpenStreetMap data. No missing trail geometry is fabricated. The preview is an orientation aid, not an operator-confirmed piste map or navigation-grade survey. The full map and operator-published trail-map link remain the authoritative next steps.

## Performance and accessibility
- Lazy IntersectionObserver mounting.
- Unique preview IDs for multiple card instances of one resort.
- Bounded WebGL context use and Leaflet fallback.
- Accessible map description and explicit keyboard-operable open button.
- Responsive compact map frame and reduced-motion support.

## Validation
- Source-level syntax validation for Phase 41 and Phase 47 scripts.
- Confirmed all 37 resort records are present in `data/resorts.json`.
- Confirmed card observer is called after each resort-grid render/update.
- Confirmed service-worker app-shell references exist.
- Live visual, WebGL/DEM tile availability and device-level regression still require the Cloudflare preview.
