# Phase 52.6 — Resort Profile Structural Correction & Photography Completion

## Objective
Correct the profile structure shown in the IOX-AROSA review PDF and complete the photography fallback behavior without inventing live camera feeds or presenting unrelated imagery as resort photography.

## Structural corrections
- Keeps the Source & review record as the single top-level Sources section.
- Nests the Phase 52.4 confidence and freshness detail inside that existing Sources section.
- Renames the nested heading to "Verification details" to avoid a second top-level Sources heading.
- Removes the older one-line review summary when the richer provenance panel is present.
- Makes the Sources module full width within the Phase 52 dashboard grid.
- Uses a compact two-column source list and a four-column provenance grid on wide desktop, two columns on tablet, and one column on narrow phones.

## Photography corrections
- Replaces the IOX-AROSA gallery-page URL previously used as an image URL with the direct Wikimedia Commons image thumbnail already documented in the repository photo-credit record.
- Retains photographer, source-page and CC BY-SA 2.0 attribution.
- Prevents Phase 52.5's short image watchdog from racing the Phase 52.1 Wikimedia photo discovery process.
- If a related resort photograph cannot be loaded, replaces the black/empty media area with an explicitly labelled destination placeholder. It is not presented as a real photograph.
- Keeps the existing destination-photo search and attribution pipeline for other resorts.

## Webcam empty state
- Improves the no-matched-camera state and adds a direct link to the resort's official operator page when one is available.
- Does not invent camera listings or display a static photograph as a live feed.

## Preserved
All 37 resort records, weather and forecast data, operating reports, pricing references, 3D topographic trail-map experience, webcam source links, navigation and existing profile actions.

## Validation
JavaScript syntax, CSS brace balance, script order, service-worker cache/precache entries, source-panel placement logic and image-attribution fields are checked before review. Desktop/tablet/mobile browser visual QA remains required.
