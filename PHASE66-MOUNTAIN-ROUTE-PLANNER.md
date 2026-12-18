# Phase 66 — YUKITERRA Mountain Route Planner

## Features
- Manual route assembly from the selected resort's available OSM piste and lift LineStrings.
- Add, remove, undo, reorder and clear route segments.
- Approximate total mapped line distance.
- Endpoint proximity check between adjacent selected features.
- Highlight an individual route segment on the existing mountain map.
- Export route geometry as GPX 1.1.
- Preserve gaps greater than 250 metres as separate GPX track segments; never invent connector geometry.
- Resort changes clear the current route to prevent mixing geometry from different mountains.

## Important limitations
- Route order is manually selected; no automatic navigation or shortest-path routing is claimed.
- Endpoint proximity is only a geometric heuristic and does not prove a real piste/lift connection.
- OSM geometry is community-contributed and may be incomplete, stale, misclassified or inaccurate.
- No lift operation, piste opening, direction, snow condition, closures, avalanche exposure or safety status is verified.
- The GPX is an export of source geometry, not a safe route recommendation or turn-by-turn navigation file.

## Integration
- Reads the Phase 41 `yukiterra:piste-network` event and `window.P41TrailMap.getSnapshot()`.
- Uses the existing `selectFeatureById` API to focus individual segments on the map.
- Loads on the trail maps page above the Phase 65 explorer and existing 3D Mountain Explorer.
