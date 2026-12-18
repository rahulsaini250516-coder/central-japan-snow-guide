# Phase 67 — YUKITERRA Mountain Navigation Intelligence

## Purpose
Extend the Phase 66 manual route planner with a map overlay, route segment / hand-off review, difficulty filtering and optional public DEM elevation profile.

## Features
- Reads the ordered feature IDs from the Phase 66 route sequence and resolves them against the Phase 41 read-only OSM network snapshot.
- Draws the selected route geometry on the existing MapLibre mountain map and fits the map to the selected route extent.
- Start and finish selectors focus the displayed route subset.
- Reviews adjacent segment endpoint proximity and identifies lift-involved hand-offs. Thresholds are geometric heuristics only.
- Difficulty filter narrows the visible section count without altering Phase 66 route data.
- Requests up to 100 sampled elevations from OpenTopoData SRTM 30 m and displays a sampled elevation profile, high/low, approximate ascent/descent and vertical range.
- Handles missing map APIs, route geometry and DEM service failures without blocking Phase 65/66.

## Data integrity
- Piste/lift geometry and tags are OpenStreetMap community data, not operator-certified.
- Elevation is a sampled public DEM, not a survey-grade terrain profile; resolution and local accuracy vary.
- Endpoint proximity is not proof of a usable ski connection.
- No turn-by-turn routing, live lift status, piste opening/direction, avalanche assessment or route safety is claimed.
- Always verify the current operator map, closures, signage and mountain conditions.

## Validation
- Static JavaScript syntax and integration checks performed.
- No live browser QA, external DEM response test or Cloudflare deployment performed.
