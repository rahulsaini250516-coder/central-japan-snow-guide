# PHASE 72.2B — Destination-Specific Resort Photography

**Project:** YUKITERRA JAPAN  
**Repository:** `rahulsaini250516-coder/central-japan-snow-guide`  
**Working branch:** `phase-72-2b-destination-resort-photography`  
**Base:** `phase-72-photography-library-refresh`  
**Status:** source implementation committed; preview/browser QA not yet verified. Production remains unchanged.

## Objective

Make resort directory cards and individual resort profiles prefer photographs that are genuinely about the named destination. The Phase 72.2A Pexels collection remains available for editorial imagery, but it must never be silently presented as a photograph of an unrelated named resort.

## Implemented

1. **Destination-first image rendering**
   - Resort-specific, rights-cleared cache results take priority.
   - Curated, licence-cleared destination photographs are used as the next fallback.
   - Pexels imagery is used only as an explicitly labelled editorial reference when no exact match is available.
   - A static editorial image is not described as a resort documentary photograph, a webcam frame or a current snow observation.

2. **Higher-confidence Commons matching**
   - Search uses the resort name, photo-match hints, English photo query and Japanese destination aliases.
   - Results must pass a destination relevance threshold, an image-size/landscape gate and the existing CC BY / CC BY-SA / CC0 / public-domain licence gate.
   - Non-commercial, no-derivatives, unknown and source-page-only permissions are rejected.
   - Existing request pacing and bounded retry behaviour are retained to avoid uncontrolled bursts against Wikimedia Commons.

3. **Japanese aliases across the active dataset**
   - Active data source: `data/resorts.json` — 101 destination records.
   - Japanese/English `photoQueries` coverage checked for 101/101 records.
   - The 37 matching legacy root-level resort records were also brought into line with their Japanese alias data.
   - Resort IDs and the operational, forecast, pricing, webcam and trail-map records were not rewritten as part of this photo update.

4. **Profile and directory consistency**
   - The individual resort profile now reads the same versioned destination-photo cache as the directory renderer.
   - A dedicated profile bridge rehydrates the profile hero and related-resort cards, including related cards that arrive after the initial page render.
   - Old profile-photo discovery that could reintroduce source-page-only legacy fallback images is disabled while the Phase 72.2B bridge is active.
   - The profile bridge does not replace actual webcam images with static editorial photos.

5. **Cache and offline shell**
   - Browser photo cache key: `yukiterra-resort-photos-v15`.
   - Service-worker cache revision: `yukiterra-japan-phase72-2b-resort-photography-r1`.
   - The new profile photo bridge is included in the service-worker app shell.

6. **Curated credited destinations**
   - Existing Commons fallbacks are retained only where the repository records a reusable licence and a source/credit.
   - Added the Unazuki Snow Park Commons image from its recorded public-domain source.
   - Legacy third-party tourism/travel image references that only had a source page and no reuse permission are not carried forward into the Phase 72.2B profile fallback set.

## Runtime image decision

| Condition | Presentation |
|---|---|
| Exact destination match with accepted licence | Destination photograph, source and creator credit |
| Curated destination photograph with recorded reusable licence | Destination photograph with source and licence credit |
| No exact reusable photograph found | Pexels editorial reference, explicitly labelled not resort-specific |
| All candidate images fail to load | Unavailable-photo state; no unrelated image is substituted |
| Webcam preview unavailable | Existing camera-unavailable / not-live presentation; editorial imagery is not passed off as a live feed |

## Source and rights policy

A source page is not, by itself, proof of permission to reproduce a photograph. Dynamic Commons selection accepts only an explicit CC BY, CC BY-SA, CC0 or public-domain licence, and retains a link to the source file and licence information. Pexels editorial fallbacks are linked to the photographer/source and the Pexels licence page. Images are not described as exact resort photography unless the destination match is supported by the image metadata/query result or a curated destination record.

## Validation completed

- Active directory dataset parsed: 101 records.
- Destination photo query coverage: 101/101 records.
- Legacy 37-record destination set brought into line with its Japanese query aliases.
- JavaScript syntax checks were run during the edits for the updated application renderer, photo library, service worker and profile bridge.
- Browser photo cache and service-worker cache identifiers updated.
- New profile bridge loaded after the earlier profile enhancement scripts.

## Verification still required

- Cloudflare preview deployment and URL resolution.
- Live Commons result quality and source/creator/licence display, destination by destination.
- Pexels CDN request success and image fallbacks.
- Desktop/mobile visual review of resort directory cards and full resort profile pages.
- Confirmation that no legacy profile recovery script overrides the final chosen image in the live browser.
- Non-photo regression check for navigation, resort data, forecasts, webcams, compare, map and trail-map interactions.

**Release gate:** no production deployment or merge is performed by this phase. Treat the phase as source-complete but not visually accepted until preview QA is recorded.
