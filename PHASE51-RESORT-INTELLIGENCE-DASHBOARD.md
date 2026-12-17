# PHASE 51 — RESORT INTELLIGENCE DASHBOARD

## Goal
Add a compact, source-aware conditions dashboard near the top of every individual resort profile.

## Dashboard fields
- Current weather and temperature from Open-Meteo at the resort's recorded coordinates.
- Forecast snowfall over the next 24 hours, labelled as modelled.
- Model snow depth, labelled separately from resort-reported snow depth.
- Resort-reported snow depth only when a numeric observation exists.
- Resort/lift operating status only when the operations dataset contains an explicit state.
- Planned opening date and dated schedule context from the season dataset.
- Number of camera links recorded for the resort.

## Data integrity
- Existing 37 resort records remain unchanged.
- Existing resort operations and season records remain the sources of truth.
- Missing operational data displays as Unknown / Not reported, never as Open.
- Modelled snow depth is not presented as a measured on-slope observation.
- Forecast weather is not an operating-status or avalanche-safety report.
- The detailed weather section, webcam collection and dedicated Webcams page remain in place.

## Preservation
- Existing individual resort profile renderer is not rewritten.
- Existing 3D terrain explorer and trail-map library remain unchanged.
- No resort, webcam, lift or snow observations are invented.
- Phase 50 webcam integration is retained.

## Validation
- [ ] JavaScript syntax check
- [ ] JSON parse check
- [ ] Index script and stylesheet wiring
- [ ] Service-worker cache revision and asset inclusion
- [ ] Dashboard data fallback and unknown-state logic
- [ ] Cloudflare preview visual QA on mobile and desktop
- [ ] Compare several resorts with different data completeness
