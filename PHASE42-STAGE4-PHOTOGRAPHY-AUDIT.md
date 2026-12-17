# Phase 42 — Stage 4: Photography Audit & Destination Image Upgrade

**Project:** Toyama Central Snow Guide  
**Repository:** `rahulsaini250516-coder/central-japan-snow-guide`  
**Branch:** `main`  
**Date:** 17 December 2026

## Scope and evidence

This audit is based on the active `main` branch source, its recursive Git tree, `index.html`, `styles.css`, `phase42.css`, `app.js`, `data/resorts.json`, `service-worker.js`, the existing photo-credit register and the Stage 3 report.

- The project contains **37 resort records** in `data/resorts.json`.
- The active `assets/resort-mini/` directory contains **37 WebP files**.
- All 37 resort IDs have an exactly named local WebP file.
- `assets/home-slideshow/` contains four locally stored slides.
- The full repository tree also contains an old nested project copy; it is not counted as active image inventory.
- Resort-detail photos are queried dynamically from Wikimedia Commons and cached in localStorage. They are not all permanently stored in the repository.
- The homepage contains attributed destination-specific Wikimedia images and Stage 3 local destination cards.
- A duplicate Myoko Suginohara image is used in two homepage slots (the hero/editorial toolkit); retain only where the editorial context needs a repeat, otherwise choose a distinct image in a future curated-source pass.

## Findings

### Confirmed improvements in this stage

1. Replaced two remaining generic Unsplash backgrounds in the legacy base stylesheet with the project's existing local winter slide assets. The Stage 3 hero and destination compositions are preserved.
2. Corrected fallback disclosure in the resort carousel: generated local fallback visuals are explicitly labelled as illustrative, not verified resort photography or live conditions.
3. Added consistent 16:9 image frames, object-fit cropping and mobile frame adjustments to the Phase 42 image layer.
4. Advanced the service-worker cache name and included the Stage 4 audit document in the app shell.

### Remaining photography limitations

- The 37 local resort files are present and have matching IDs, but filename presence alone does not prove the photograph actually depicts the named resort. A visual review of every binary was not possible through the text-only repository interface.
- Runtime Commons search currently filters by broad ski/snow/mountain terms. It does not enforce a strong destination-name match on every result. This can surface nearby but incorrect imagery.
- Three curated fallback items in `RESORT_PHOTO_FALLBACKS` use third-party source pages rather than an explicit open licence: Trip.com, Tabi Tabi Nanto and Gokayama Official Travel Guide. Their display permissions are not established by the source-page URL alone. They have not been copied into local assets.
- A complete HTTP status, image-dimension and production rendering check for every external image is still outstanding; the current GitHub connector supports text/metadata reads, not a browser visual session or arbitrary binary image inspection.
- No new AI-generated image is included or misrepresented as documentary photography.
- Current dynamic carousels are lazy-loaded. Explicit dimensions/aspect-ratio are now supplied by the shared styles, but full real-browser CLS/performance measurements remain outstanding.

## Source and licence register

Existing credits are retained in `PHOTO-CREDITS.md`. Phase 41 records the authors and Creative Commons licences for its six homepage replacements. The older resort fallback sources listed above are labelled "Source page" in code and are not treated as open-licensed.

## Files changed

- `app.js` — clearer illustrative fallback label.
- `styles.css` — replace two generic Unsplash backgrounds with local winter imagery.
- `phase42.css` — consistent image frames and responsive crop behaviour.
- `service-worker.js` — Stage 4 cache revision and audit document precache.
- `PHOTO-CREDITS.md` — stage audit note and permission caveat.
- `PHASE42-STAGE4-PHOTOGRAPHY-AUDIT.md` — this report.
- `VERSION.txt`, `README.md`, `release-manifest.json` — Stage 4 status and scope.

## Verification

| Check | Result |
|---|---|
| Resort records in JSON | 37 |
| Active resort-mini assets | 37 |
| Resort IDs with missing exact local asset | 0 |
| Home slideshow local assets | 4 |
| Legacy Unsplash background declarations | 2 replaced |
| Stage 3 destination cards | Preserved |
| All 30 route keys / maps / forecasts | Not modified |
| External photo HTTP responses | Not verified in browser |
| Binary-by-binary visual identity review | Pending |
| Desktop/mobile deployed rendering | Pending |
| Cloudflare deployment | Not verified |

## Status

**Stage 4 source-level corrections and inventory report are committed.** This is not a claim that all 37 images have been visually authenticated, that every third-party source grants reuse permission, or that production Cloudflare/browser QA has passed. Those items remain explicitly open rather than being reported as complete.
