# PHASE 55.1 — YUKITERRA HOMEPAGE: MOUNTAIN WEATHER & SNOW FORECAST INTEGRATION

## Scope
- Adds a selectable Mountain Weather & Snow Outlook section to the homepage, placed immediately after the existing regional snowfall summary.
- Shows current model weather, feels-like temperature, wind direction and speed, gusts, humidity, modelled snow depth and current precipitation for the selected resort.
- Adds 24/48/72-hour snowfall summary and an hourly snowfall strip (12 samples, two-hour spacing).
- Defaults to a Toyama resort and remembers the visitor's selection in browser-local storage.
- Uses the existing Phase 19 shared 37-resort Open-Meteo forecast request and Phase 55 snapshot event. It does not make a duplicate homepage weather API request.
- Leaves the dedicated Mountain Forecast page, Snow Outlook, Historical Snow, and YUKITERRA LIVE routes intact.

## Data boundaries
- All weather and snowfall values are coordinate-based Open-Meteo model output.
- Model snow depth is not a resort snow-stake reading.
- Current precipitation in mm is not precipitation probability.
- Hourly snowfall is a forecast estimate, not an observation or guarantee of lift/piste operation.
- Missing values remain unavailable rather than being silently displayed as zero.

## QA status
- Source delimiter checks for the Phase 19 bridge, Phase 55.1 JavaScript, CSS and service worker: passed.
- Release manifest and 37-resort JSON: parsed successfully; resort count remains 37.
- Homepage route wiring, asset links, all widget selector IDs and duplicate-ID checks: passed.
- Data-flow checks: requested current and hourly fields are present in the shared Phase 19 batch; Phase 55.1 consumes the existing snapshot event and makes no independent Open-Meteo request.
- Cloudflare Workers Build: successful; Phase 55.1 preview deployment confirmed.
- Browser visual QA: pending user review; the deployed workers.dev page could not be rendered by the assistant's browser inspection tool.
- Production: unchanged; no merge performed.
