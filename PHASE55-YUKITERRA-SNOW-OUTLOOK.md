# PHASE 55 — YUKITERRA SNOW OUTLOOK: COMPLETE FORECAST CENTRE TRANSFORMATION

## Scope
- Replaces the Snow outlook route with a premium forecast centre.
- Reuses the existing Phase 19 regional forecast and ensemble pipeline; no second background feed is introduced.
- Uses the existing 37-resort directory coordinates and prefecture metadata.
- Adds a Leaflet map, compact resort leaderboard, filters, sorting, summary metrics and an on-demand three-resort seven-day comparison.
- Moves 2026–27 opening dates and dated operator notices to a separate Season Watch route, linked from Explore, so the forecast centre stays focused on weather and snowfall.
- Integrates the existing Phase 30 historical snowfall and ERA5 / ERA5-Land reanalysis module into the same Snow Outlook route, preserving 7/30/90-day selection, daily chart, records table and CSV export.
- Changes the historical-snow navigation shortcut to open the unified Snow Outlook at the historical section.
- Preserves YUKITERRA LIVE and the Phase 54 worker endpoints.

## Data semantics
- Next 24/48/72-hour, next-seven-day snowfall, recent snowfall, model snow depth, minimum temperature, wind gust and freezing-level data are existing Open-Meteo model outputs.
- Precipitation probability is not relabelled as snowfall probability.
- Ensemble spread is explicitly not presented as a calibrated confidence percentage or avalanche/safety score.
- Selected-resort comparison requests only the selected coordinates and labels its output as model data.
- Missing forecast results remain unavailable, rather than being coerced to zero.

## QA status
- Source-level checks: pending after commit.
- Cloudflare preview: pending deployment after PR creation.
- Browser visual QA: pending user review of preview.
- Production: unchanged; no merge performed.
