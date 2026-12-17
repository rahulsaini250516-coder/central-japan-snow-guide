# Phase 36.1 — Homepage feature-card QA

**Project:** Toyama Central Snow Guide  
**Checked:** 17 December 2026  
**Branch:** `main`  
**Live URL supplied:** https://central-japan-snow-guide.rahulsaini-250516.workers.dev/

## Source and markup checks

| Check | Result |
|---|---|
| Nine feature cards are present | PASS |
| All nine cards retain their existing registered routes | PASS |
| Nine different remote photograph URLs are assigned | PASS |
| Nine matching local fallback images exist in `assets/resort-mini/` | PASS |
| Phase 36 stylesheet is linked after Phase 34 styles | PASS |
| Phase 36 fallback script is linked after Phase 34 scripts | PASS |
| Desktop / tablet / mobile grid rules are present (3 / 2 / 1 columns) | PASS |
| Keyboard-visible focus and reduced-motion rules are present | PASS |
| All nine photo-credit blocks exist | PASS |
| No nested anchor elements remain inside clickable feature cards | PASS — corrected in this QA pass |
| Service-worker cache version is bumped to Phase 36 | PASS |
| Phase 36 CSS and JavaScript are included in the offline app shell | PASS |
| Release manifest is valid JSON and identifies release 36.0 | PASS |

## Existing route verification

| Feature | Route | Result |
|---|---|---|
| Snow outlook | `?page=snow-intelligence` | PASS |
| Webcams | `?page=webcams` | PASS |
| Trail maps | `?page=trail-maps` | PASS |
| Mountain conditions | `?page=lift-status` | PASS |
| Compare resorts | `?page=compare` | PASS |
| Nearby guide | `?page=nearby-guide` | PASS |
| Road cameras | `?page=road-cameras` | PASS |
| Trip cost planner | `?page=trip-budget` | PASS |
| Mountain journal | `?page=mountain-notes` | PASS |

## Correction made during QA

The photo credits originally contained source links nested inside the whole-card navigation anchors. Nested anchors are invalid interactive markup and can create inconsistent click behavior. The nine credit labels are now non-interactive text inside the card; the complete source and licence links remain documented in `PHOTO-CREDITS.md`. This leaves each feature card with one unambiguous navigation target.

## Production URL and browser test status

The owner supplied this deployment URL:

https://central-japan-snow-guide.rahulsaini-250516.workers.dev/

I attempted to open the live URL with the available web retrieval tool; it reported that the host was not accessible to that tool. A separate network request from the execution environment failed at DNS resolution (`Temporary failure in name resolution`). These are limitations of this test environment and do **not** prove that the website is down.

The current environment does not provide an interactive browser session to load the site, resize the viewport, click cards, inspect browser DevTools or view computed styles. Therefore the following production checks remain **NOT TESTED**:

- Deployed homepage at 1920px, 1366px, tablet and 390px mobile.
- Deployed thumbnail loading and fallback behavior in a real browser.
- Actual clicks through all nine routes on the Workers URL.
- JavaScript console errors, CSS network errors and touch behavior.
- The deployed service-worker update and cache activation cycle.

The exact production URL is now known; the remaining blocker is that this environment cannot retrieve or interact with that host. Do not treat source-level checks as production sign-off.

## Conclusion

**Repository/source QA: PASS. Production/browser QA: NOT TESTED (environment access limitation).**

The nine cards, routes, image fallbacks, responsive CSS rules, credit markup and service-worker wiring pass repository inspection. The nested-link markup issue found during QA has been corrected and committed. No claim is made that the live Worker has been visually or interactively tested.
