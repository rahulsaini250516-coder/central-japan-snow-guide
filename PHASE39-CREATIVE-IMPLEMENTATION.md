# Phase 39 — Creative Winter Experience & Advanced Motion Design

**Project:** Toyama Central Snow Guide  
**Repository:** `rahulsaini250516-coder/central-japan-snow-guide`  
**Branch:** `main`  
**Audit / implementation date:** 17 December 2026  
**Release:** 39.0

## Executive result

Phase 39 source changes are implemented in the existing static HTML/CSS/JavaScript project. The main functional gap found during the creative review was that the homepage hero had arrows, pause/play, dots and a counter in the markup, but no script in the inspected repository actually changed the active slide. Phase 39 adds the missing controller and refines the existing visual system without replacing the existing design architecture.

**Status:** source implementation complete; production browser QA pending.

## 1. Visual and photography audit

The inspected homepage already contains a curated photography set:

| Area | Existing coverage |
|---|---:|
| Attributed hero / carousel destination photos | 4 |
| Individually photographed and attributed homepage feature cards | 9 |
| Regional photographic discovery cards | 4 |
| Local resort mini fallback assets | 37 |

The nine homepage feature cards already have distinct destination-matched photographs and individual credits. The four hero slides retain their Commons author, source and licence attribution. The 37 named resort fallback assets and the existing photo-discovery process are also retained. The image audit confirmed markup inventory, unique homepage image source assignments and attribution presence; a full pixel-by-pixel visual inspection of every resort fallback asset was not completed in this environment.

The Unazuki winter-escape feature keeps its archival 2008 image and the explicit archival context. It is not relabelled as a current resort photograph.

Two original alpine concept visuals were generated during art direction exploration. They were not committed as destination photography because they do not document any named resort; synthetic scenery would risk implying a real location or current resort conditions. The existing source-attributed photographs and labelled resort fallbacks remain the truthful choice for location-specific cards.

## 2. Hero carousel implementation

Added `phase39.js` and connected it after the Phase 36 scripts.

The carousel now supports:
- Automatic progression every 8.2 seconds.
- Previous and next controls.
- Pause and play with updated accessible labels and pressed state.
- Selectable slide indicators with `aria-current`.
- Live scene-label and slide-counter updates.
- Left/right keyboard navigation while focus is within the hero.
- Touch swipe navigation.
- Autoplay pause while hovered, focused, document-hidden or outside the viewport.
- Autoplay disabled when reduced motion is requested.

This fixes the previous gap between the visible hero controls and the missing interaction controller. Existing slide images, fallback behaviour and Phase 34 photo-credit updates remain in place.

## 3. Visual and motion refinements

Added `phase39.css`:
- Strengthened the cinematic hero shade and active-image treatment.
- Refined the scene label, controls and photo-credit surface.
- Added a soft pointer-follow light treatment to the existing feature cards.
- Refined regional card highlight behaviour and editorial-image hover treatment.
- Included responsive and reduced-motion rules.

The pointer-follow behaviour runs only on fine-pointer devices and is disabled for coarse pointers and reduced-motion users. Existing Phase 34 reveal behaviour and Phase 36 card layout remain intact.

## 4. Files changed

| File | Change |
|---|---|
| `index.html` | Links Phase 39 stylesheet and script after Phase 36. |
| `phase39.css` | New visual/motion layer. |
| `phase39.js` | New accessible hero carousel controller and card pointer-light interaction. |
| `service-worker.js` | Adds Phase 39 assets to the app shell and advances the cache name to `toyama-central-snow-guide-phase39-winter-experience`. |
| `VERSION.txt` | Release marker updated to 39.0. |
| `release-manifest.json` | Records Phase 39 implementation and validation state. |
| `README.md` | Documents Phase 39 behaviour and retained architecture. |

## 5. Preservation checks

- Existing 30 route keys remain in the inline router.
- No HTML IDs were duplicated by the changes.
- Existing route mappings were not edited.
- Existing Open-Meteo, archive, resort and road data providers were not changed.
- Existing five shared JSON dataset loading and caching behaviour is unchanged.
- Leaflet, resort photo discovery, user storage, favourites, journal, trip planning and import/export features are not modified.
- Existing Cloudflare deployment files and publishing configuration are retained.
- Phase 39 CSS/JS are in the service-worker shell.

## 6. Source verification

| Check | Result |
|---|---|
| Phase 39 JavaScript syntax | PASS |
| Service-worker JavaScript syntax | PASS |
| Phase 39 CSS brace balance | PASS — 40 opening / 40 closing braces |
| Phase 39 CSS and JS linked in `index.html` | PASS |
| Phase 39 CSS and JS listed in service-worker app shell | PASS |
| Route keys in router | 30 preserved |
| Duplicate IDs in `index.html` | 0 found |

## 7. Remaining production verification

The following require a real browser after Cloudflare publishes the latest main-branch commits:
- Hero auto-advance, pause/play, dots, arrows, keyboard and touch interaction.
- Visual rendering at desktop, laptop, tablet and mobile sizes.
- Reduced-motion behaviour in a browser with the OS preference enabled.
- Pointer-follow card light on desktop and no effect on touch devices.
- Service-worker activation and Phase 39 cache replacement.
- All 30 routes and key feature interactions.
- Image loading/fallback behaviour, console output and network requests.

These are marked NOT TESTED rather than being assumed to pass.

## Final status

**Phase 39 source implementation is complete. Production sign-off is pending real browser verification.** No new framework, build system, hosting service or alternative deployment method was introduced.
