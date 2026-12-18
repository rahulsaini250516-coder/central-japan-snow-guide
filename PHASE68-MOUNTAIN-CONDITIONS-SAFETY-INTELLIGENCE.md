# Phase 68 — YUKITERRA Mountain Conditions & Safety Intelligence

## Purpose
Add a source-transparent mountain conditions layer to the existing YUKITERRA LIVE intelligence centre.

## Delivered
- Resort selector across the coordinate-backed resort directory.
- Open-Meteo coordinate forecast: temperature, apparent temperature, wind speed/direction/gust, humidity, hourly visibility where supplied, 24/48-hour snowfall, model snow depth and daily max gust.
- Separate labels for model output, official agency sources, specialist avalanche bulletins and operator reports.
- Direct JMA links for active warnings, heavy-snow portal and observed snow data.
- Japan Avalanche Network bulletin links and Niseko-specific local bulletin link; no avalanche danger score is generated.
- Existing dated resort-operations dataset integrated as an operator snapshot where values exist; otherwise status is explicitly Unknown / link only.
- Hakuba Valley and Shiga Kogen official lift status references, plus SNOLIO secondary cross-check.
- Retrieved-at and source issue timestamps, with freshness labels for dated operator data.
- Responsive layout and service-worker cache version bump.

## Confidence semantics
Confidence is source provenance, not a safety probability:
- Official observation: agency station observation.
- Model estimate: forecast grid value at resort coordinates.
- Operator reported: dated source snapshot.
- Specialist bulletin: specialist organisation, region and issue date.
- Link only / Unknown: no current imported value; never treated as safe, zero or open.

## Safety boundaries
- No avalanche rating or risk score is calculated.
- JAN regional coverage is not universal; region-specific bulletin must be checked.
- JMA warnings and snow analyses are external links; the UI does not claim an empty recent feed means clear conditions.
- Open-Meteo visibility is a model estimate, not measured slope visibility.
- Lift status remains unknown unless an operator snapshot is actually present and dated.
- Always follow operator closures, patrol instructions, local warnings and mountain signs.

## Validation
Static JavaScript syntax, JSON parsing, asset references and service-worker wiring checked. No live browser QA, live API verification or Cloudflare deployment performed.
