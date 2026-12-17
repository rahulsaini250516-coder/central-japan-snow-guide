# Phase 40 — Premium Resort Discovery & Profile Experience

**Project:** Toyama Central Snow Guide  
**Repository:** `rahulsaini250516-coder/central-japan-snow-guide`  
**Branch:** `main`  
**Release:** 40.0  
**Date:** 17 December 2026

## Result

Phase 40 improves the existing 37-resort directory and individual resort profiles using the existing static HTML/CSS/JavaScript architecture. It also fixes a concrete photo-gallery continuity issue between the directory and individual resort pages.

**Status:** source implementation complete; production visual and interaction checks pending.

## 1. Confirmed issue corrected — profile photo cache mismatch

The resort directory in `app.js` stores discovered, credited resort photo galleries under:

`cjsnow-resort-photos-v10`

Individual resort profiles in `phase22.js` were still reading:

`cjsnow-resort-photos-v9`

This version mismatch could prevent a profile page from reading photographs already discovered and cached while browsing the directory, causing the profile to use its illustrative fallback instead.

Phase 40 aligns the profile reader to `cjsnow-resort-photos-v10`. The existing photo discovery, attribution and illustrative fallback rules remain unchanged.

## 2. Resort-card accessibility semantics

The resort directory card is an `article` containing independent compare and favourite buttons and a full-profile link. It previously declared the entire article as `role="button"`, despite those nested controls.

Phase 40 changes the card role to a labelled `group`. The card remains focusable; Enter and Space still open its quick-view modal. The nested compare, favourite and profile-link controls retain their separate actions.

## 3. Resort discovery and profile visual refinements

Added `phase40.css` for:
- More consistent photographic framing and card proportions in the resort directory.
- Clearer region labels and photo credits.
- Refined compare, favourite and full-profile actions.
- More visible keyboard focus.
- Improved directory grid behaviour across desktop, tablet and mobile.
- More polished individual profile hero, image thumbnails, profile statistics, camera cards and source links.
- Touch-device and reduced-motion overrides.

No new photograph was assigned to a resort, and no resort data or operating status was invented.

## 4. Files changed

| File | Change |
|---|---|
| `app.js` | Resort cards now use labelled group semantics while retaining card quick-view keyboard behaviour. |
| `phase22.js` | Individual profile pages now read the same versioned photo cache as the resort directory. |
| `phase40.css` | New dedicated responsive resort directory and profile presentation layer. |
| `index.html` | Links Phase 40 CSS after the existing Phase 39 styles. |
| `service-worker.js` | Adds Phase 40 CSS to the app shell and advances the cache name to `toyama-central-snow-guide-phase40-resort-discovery`. |
| `VERSION.txt` | Release marker updated to 40.0. |
| `README.md` | Documents the Phase 40 changes. |
| `release-manifest.json` | Records implementation and verification state. |

## 5. Preservation

- All 37 existing resort records are retained.
- Existing search, filters, compare, favourites and resort quick-view behaviour are retained.
- Existing individual resort profile route and page content are retained.
- Existing Commons photo discovery, licence checks, credits and local illustrative fallbacks are retained.
- Existing seasonal data, Open-Meteo weather, webcams and source links are unchanged.
- Existing Leaflet maps, journal, trip planner, local storage, import/export and other routes are unchanged.
- No new framework, build system or deployment provider was added.
- Existing Cloudflare and GitHub deployment configuration was retained.

## 6. Source verification

| Check | Result |
|---|---|
| `app.js` JavaScript syntax | PASS |
| `phase22.js` JavaScript syntax | PASS |
| `service-worker.js` JavaScript syntax | PASS |
| `phase39.js` JavaScript syntax | PASS |
| Phase 40 CSS braces | PASS — 89 opening / 89 closing |
| Phase 40 stylesheet link | PASS |
| Service-worker app-shell entry | PASS |
| Directory/profile photo-cache keys | PASS — both v10 |
| Resort-card labelled group semantics | PASS |
| Existing route keys | 30 preserved |
| Duplicate HTML IDs | 0 found |

## 7. Remaining browser QA

The following still require the live site after Cloudflare publishes the Phase 40 commits:
- Confirm a resort gallery discovered in the directory appears on its individual profile page.
- Check resort-card layout at desktop, tablet and mobile widths.
- Check nested compare, favourite and full-profile controls.
- Check Enter/Space quick-view activation and visible focus.
- Check profile photo thumbnails, source credits and mobile overflow.
- Confirm service-worker activation and the Phase 40 cache name.
- Recheck Console and Network for asset errors.

These are marked NOT TESTED, not assumed to pass.

## Final status

**Phase 40 source implementation is complete. Production browser verification remains pending.**
