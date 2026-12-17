# PHASE 51.1 — RESORT PROFILE VISUAL COMPLETION

## Scope
- Add a resilient local-image fallback when a resort hero photograph fails to load.
- Improve the hero's visual fallback so a failed remote image never leaves a flat black rectangle.
- Add a compact topographic-style visual summary using only the resort's already-recorded mountain statistics.
- Tighten vertical rhythm and improve the visual hierarchy of the mountain section.
- Improve webcam preview framing and empty/unavailable presentation without inventing live feeds.

## Integrity
- Contour artwork is decorative and explicitly labelled illustrative, not a navigational map or measured terrain model.
- Existing source attributions and mountain-statistic values remain unchanged.
- No webcam is represented as live unless its provider actually supplies a preview.
- Existing resort records, Phase 51 conditions dashboard, season data, 3D terrain explorer and dedicated Webcams page are preserved.

## QA
- Source syntax, responsive CSS, service-worker wiring, and data preservation to be validated.
- Cloudflare preview visual QA required on desktop and mobile before merge.
