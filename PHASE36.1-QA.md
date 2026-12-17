# Phase 36.1 — Homepage feature-card QA

**Project:** Toyama Central Snow Guide  
**Checked:** 17 December 2026  
**Branch:** `main`  
**Scope:** Phase 36 homepage feature-card section and its dependencies.

## Source and asset checks

| Check | Result |
|---|---|
| Nine feature cards are present | PASS |
| All nine cards retain their existing registered routes | PASS |
| Nine different remote photograph URLs are assigned | PASS |
| Nine matching local fallback images exist in `assets/resort-mini/` | PASS |
| Phase 36 stylesheet is linked after Phase 34 styles | PASS |
| Phase 36 fallback script is linked after Phase 34 scripts | PASS |
| Desktop / tablet / mobile grid rules are present (3 / 2 / 1 columns) | PASS |
| Keyboard focus and reduced-motion rules are present | PASS |
| Service-worker cache version is bumped to Phase 36 | PASS |
| Phase 36 CSS and JavaScript are included in the offline app shell | PASS |
| Release manifest is valid JSON and identifies release 36.0 | PASS |
| `phase36.js` passes `node --check` | PASS |
| `phase36.css` parses with zero CSS parse errors | PASS |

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

## Photograph endpoint spot-check

All nine image URLs were opened and returned image content during this check. The set contains distinct winter scenes for Myoko, GALA Yuzawa, Kawaba, IOX-AROSA, Naeba, a Shirakawa gassho-zukuri property, a snowy Ainokura road, Fujiten / Mount Fuji and Tanigawadake. Each card links its image credit to the associated source page and licence / usage notice where supplied.

This validates that the source endpoints responded during the check. It does **not** prove that every browser, network, cached copy or future request will load them successfully. The matching local fallback paths are present in the repository.

## Live deployment checks still pending

The repository README and source do not identify the deployed Cloudflare Pages URL. The repository has no GitHub Actions workflow runs or commit status checks that confirm a Cloudflare deployment. As a result, this QA pass does not claim to have tested:

- the deployed Cloudflare page at real desktop, tablet and mobile breakpoints;
- real browser image downloads on the deployed origin;
- actual navigation clicks through all nine routes on the deployed origin;
- browser console output, touch interaction or the deployed service-worker update cycle.

A live deployment check requires the exact public Cloudflare Pages URL. Until then, the results above are source-level QA plus external photograph endpoint checks, not a full production sign-off.

## Conclusion

**Source-level QA: PASS. Production/browser QA: PENDING.**

No route, stylesheet-link, script-link, local fallback-path or CSS-syntax defect was found in the Phase 36 feature-card implementation. No application code was changed during this QA checkpoint.
