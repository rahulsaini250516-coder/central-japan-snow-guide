# Phase 41 — Immersive 3D Topographic Ski Trail Map Engine

**Project:** Toyama Central Snow Guide  
**Repository:** \`rahulsaini250516-coder/central-japan-snow-guide\`  
**Branch:** \`main\`  
**Date:** 17 December 2026

## Existing system audit

- Existing regional and resort maps use Leaflet 1.9.4.
- The former Trail Maps panel contained a five-resort animated prototype with synthetic piste/lift offsets; its own disclaimer said that geometry was schematic and not surveyed.
- The 37 resort records include individual directory coordinates and partially sourced mountain statistics, but no stored GeoJSON piste/lift lines, individual trail geometries or verified lift-station coordinates.
- The new engine replaces the schematic prototype in the Trail Maps route. Other Leaflet maps remain.

## Implemented in source

- Lazy-loaded MapLibre GL JS 6.22.0.
- Real elevation mesh using Terrarium-encoded AWS/Mapzen raster DEM tiles, MapLibre \`setTerrain\`, and a hillshade layer derived from the DEM.
- OpenTopoMap topographic contour/relief raster overlay; Winter Topographic, Dark Alpine and Classic Outdoor styles.
- Terrain exaggeration, camera reset, zoom, compass, bearing, pitch, fullscreen and metric scale controls.
- On-demand Overpass queries for one selected resort at a time: downhill piste ways, aerialway lines, station nodes, mountain peaks, mapped winter-sports areas and mapped facilities.
- Local 12-hour geometry cache. The app does not request detailed geometry for all 37 resorts at startup.
- Two-finger touch pitch is enabled; selecting a piste marks its actual first and last mapped OSM vertices. Switching to another feature clears the previous piste highlight and profile.
- Difficulty-colored community-mapped piste layers, lift lines, stations, peaks, facilities, mapped boundary polygons, feature selection, distinct green piste-start and red piste-finish markers, and an approximate DEM-sampled profile when enough terrain samples are available.
- Missing geometry is reported as unavailable. No piste or lift lines are invented.
- Responsive controls support mouse and touch navigation. The existing English/Japanese/Simplified Chinese locale controller is retained.

## First pilot: IOX-AROSA

- Directory locator: 36.533, 136.827; this coordinate is not asserted to be a lift entrance or trailhead.
- The operator's published slope page lists seven named courses and lengths. That operator list is not converted into route geometry because the public page does not expose machine-readable trail coordinates.
- A separately reviewed OpenStreetMap/OpenSkiMap community snapshot reported nine mapped downhill lines and six mapped lifts. These community counts are distinct from the operator's published totals and do not represent today's open runs.
- OSM geometry is loaded live for the selected resort and is not matched one-to-one with operator-named courses.

## Data sources and licensing

- Elevation: AWS Open Data Registry Terrain Tiles (Mapzen/Terrarium encoding). Underlying terrain-source attribution is linked in the map.
- Basemap: CARTO raster basemaps and OpenStreetMap raster tiles, with attribution.
- Topographic overlay: OpenTopoMap with its attribution/licensing notice.
- Pistes, aerialways, stations, peaks, facilities and winter-sports polygons: OpenStreetMap community data, with ODbL attribution.
- MapLibre GL JS is pinned to 6.22.0.
- Public tile and Overpass services are best-effort public endpoints and have no production SLA. The map uses selected-resort requests and local geometry caching; it does not bulk-download map tiles.

## Files changed

- \`index.html\` — replaces the schematic Trail Maps panel and loads the new map assets.
- \`app.js\` — removes synthetic route generation and directs resort cards to the 3D viewer.
- \`phase41-terrain-map.js\`, \`phase41-terrain-map.css\` — DEM terrain engine, OSM data, feature layers, controls, responsive UI and profiles.
- \`phase42-stage8.js\` — Japanese and Simplified Chinese labels.
- \`service-worker.js\`, \`VERSION.txt\`, \`README.md\`, \`release-manifest.json\` — offline shell and release metadata.

## Verification boundary

JavaScript syntax, CSS structure, route wiring, schematic-code removal, service-worker declarations and manifest JSON are checked before the source release. Live DEM tile delivery, Overpass CORS/feature response, 3D rendering quality, feature selection, DEM profile sampling, mobile gestures, route/layer tests and Cloudflare production compatibility still require deployed-browser verification.

## Status

**Source implementation committed to \`main\`; live browser and production verification remain outstanding.**


## Recovery follow-up — map initialisation failure

A user screenshot showed the 3D map frame reporting "Map initialisation failed". The startup pipeline has now been revised:

- The initial MapLibre style contains only the essential CARTO raster basemap. DEM, hillshade, topographic overlay and resort vector layers are attached after that initial style fires its load event.
- Failure to attach the optional DEM/hillshade source is treated as a terrain warning, not a fatal map initialisation error.
- If MapLibre construction fails (including a WebGL2/GPU context failure, which MapLibre GL JS 6 can throw from its constructor), the viewer removes the failed canvas and mounts a Leaflet/OpenTopoMap fallback in the same map container.
- Resort marker, resort selection, OSM piste/lift geometry, difficulty filters, feature detail panel, and trail start/finish markers are supported in fallback mode. A raster-DEM elevation profile cannot be produced in that 2D mode.
- The map status reports whether it is showing full 3D DEM terrain, the 2D fallback, or the base map without DEM relief.

The screenshot did not include a readable browser-console exception, so the exact cause on the user's device cannot be confirmed from the image alone. This change is designed to handle the likely WebGL2/GPU failure and the separate optional-terrain failure modes without leaving the page blank.

**Still pending:** open the deployed page on the same browser/device and verify the actual rendering mode, check the displayed diagnostic message if it falls back, and inspect browser-console/network errors if the 3D path still fails.

- When MapLibre v6 throws a \`GPUInitializationError\`, the fallback status explicitly identifies a WebGL2 graphics-context failure. The detected error is retained in the status line after the selected-resort OSM request finishes, so the failure reason is not overwritten by a later data response.


## Screenshot follow-up — fallback state and map viewport

A later user screenshot confirmed that the Leaflet/OpenTopoMap fallback was displaying map tiles, but the UI still showed terrain checkboxes as enabled and the 3D claim as if DEM terrain were active.

Changes:
- A map-mode badge now reports **3D TERRAIN ACTIVE**, **2D MAP · DEM UNAVAILABLE**, or **2D TOPOGRAPHIC FALLBACK** based on the live engine state.
- The scale note also changes between DEM terrain and flat-map mode.
- Terrain, hillshade, exaggeration and a separate contour overlay control are disabled when the selected rendering mode cannot support them. This avoids implying that unavailable features are operating.
- A **Retry 3D mode** button tears down the Leaflet fallback and attempts to initialise MapLibre again. This is useful after enabling hardware acceleration or updating a browser/GPU driver.
- The map canvas is explicitly sized to 640px on desktop and 510px / 455px on mobile breakpoints. The desktop layer panel can scroll independently.

The screenshot itself shows a 2D topographic basemap (Leaflet zoom buttons and flat OpenTopoMap-style tiles), not a 3D terrain surface. The actual reason MapLibre failed on the user's system still needs the runtime error/status message or browser console.

- The Retry 3D control is also shown when MapLibre loads a 2D basemap but its DEM source cannot provide 3D terrain. The WebGL/DEM failure reason remains visible even when an Overpass query returns no piste geometry.


## Resort directory — individual miniature 3D terrain previews

Every resort card in the Trail Maps directory now mounts its own location-specific terrain preview rather than the former static placeholder.

Implementation:
- MapLibre GL JS mini-maps use the same Terrarium DEM source as the full terrain engine, a hillshade layer and a tilted/pitched camera. Each preview is centred on that resort's own latitude/longitude.
- OpenStreetMap community-mapped downhill pistes are drawn in difficulty colours; mapped lift lines use a separate amber dashed style. The preview reuses the existing per-resort OSM browser cache when available.
- If a resort has no mapped piste geometry, the card says **3D TERRAIN · NO PISTE DATA** instead of fabricating routes. When DEM is unavailable, piste overlays remain available on the 2D topographic basemap.
- The map previews are lazy-mounted with IntersectionObserver, limited to three active preview maps and two concurrent initialisations. Off-screen maps are removed to limit GPU/WebGL memory use. Filtered-out cards are cleaned up.
- A Leaflet/OpenTopoMap fallback is used when WebGL2/MapLibre is unavailable. This fallback is explicitly labelled 2D and does not claim to show 3D terrain.
- Each card opens the existing full-size 3D terrain explorer for the same resort. Tile and data attribution is displayed in the preview.

Source validation passed for JavaScript syntax and CSS structure. Actual tile delivery, per-resort OSM coverage, visual accuracy and browser GPU performance still require live browser verification after deployment.

- Reliability refinement: basemap tile errors no longer trigger a premature 2D fallback during style loading. OpenStreetMap/Overpass failures are isolated from DEM rendering, so a working 3D terrain preview remains visible with an explicit piste-data-unavailable label.

- Observer compatibility refinement: browsers without IntersectionObserver still mount previews within the same bounded concurrency/context budget. Preview records also transition to a ready state after either 3D or 2D fallback setup.
