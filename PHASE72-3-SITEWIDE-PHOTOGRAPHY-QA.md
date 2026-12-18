# PHASE 72.3 — SITE-WIDE PHOTOGRAPHY QUALITY ASSURANCE

**Project:** YUKITERRA JAPAN  
**Working branch:** `phase-72-3-sitewide-photography-qa`  
**Base branch:** `phase-72-2b-destination-resort-photography`  
**Review date:** 18 December 2026  
**Scope:** Homepage/editorial photography, 101 resort records, resort directory cards, resort profiles, attribution, legacy image fallbacks, service-worker assets and repeatable browser QA.

## Executive result

**Static source and repository checks: PASS. Live visual acceptance: PENDING.**

The phase corrects several source-level photography risks and adds two repeatable QA runners. It does not claim that every CDN image has been loaded or visually authenticated in a live browser. A Cloudflare preview URL and browser runtime are required for that release gate.

## 1. Static audit results

| Check | Result |
|---|---:|
| Active resort records | 101 |
| Unique resort IDs | 101 |
| Japanese photo-query coverage | 101 / 101 |
| Curated editorial Pexels library | 20 unique images |
| Homepage hero slides with linked author and licence credits | 4 / 4 |
| Homepage toolkit photo credits | 6 |
| Homepage regional/experience photo credits | 4 |
| Homepage images missing alt attributes | 0 |
| Local references in `index.html` unresolved | 0 |
| Service-worker precache assets | 187 |
| Missing service-worker precache assets | 0 |
| JavaScript syntax checks (application, photo library, profile bridge, legacy profile modules, service worker) | PASS |

These checks were run against the committed feature-branch source. They are not a substitute for browser-level rendering or external image-request checks.

## 2. Source corrections

### 2.1 Geographically honest editorial fallbacks
- Resort cards now use an exact destination image where a sufficiently relevant, reusable-licence match exists.
- If no exact result exists, the editorial fallback prefers Japan-wide imagery rather than randomly assigning a Hakuba, Yamagata or Hokkaido photograph to an unrelated destination.
- Hakuba and the Yuzawa area retain their corresponding regional editorial references, with an explicit not-resort-specific label.
- Resort profiles follow the same fallback selection rule.

### 2.2 Legacy miniature-image recovery
- Phase 52.2, 52.3 and 52.5 contained independent recovery handlers that could restore old `assets/resort-mini/*.webp` illustrations after a destination-photo request failed.
- Those legacy handlers now return early while the Phase 72.2B photo bridge is active.
- The legacy files remain in the repository for backwards compatibility; they are not approved as documentary resort photographs.
- A failed destination image must not silently become an unrelated miniature illustration.

### 2.3 Homepage descriptions and attribution
- Corrected three unsupported homepage image descriptions: generic Japan-wide imagery is no longer described as a specific Ainokura/Gokayama scene, a named Tenjindaira course, or a verified Hokuriku resort photograph.
- Added linked photographer/source and Pexels licence captions to all four hero slides.
- Added visible photographer/provider labels to the six Pexels toolkit cards and four regional experience cards.
- Added responsive credit styling to the existing Phase 43 homepage stylesheet.
- The static webcam and road-camera reference cards remain labelled as photographs/reference imagery, not live feeds.

### 2.4 Cache revision
- Service-worker cache revision: `yukiterra-japan-phase72-3-photography-qa-r1`.
- The service worker already includes the Phase 72 library, profile bridge and Phase 43 stylesheet; the revision invalidates the previous app shell so the new credits and fallback rules can load.

## 3. Automated QA tools added

### Static repository audit
Run from the repository root:

```bash
node scripts/phase72-3-static-audit.mjs
```

Checks canonical resort data, Japanese photo queries, photo-library IDs and URLs, visible homepage credits, image alt attributes, local HTML references, service-worker precache references and legacy profile-fallback guards.

### Live browser photography audit
Install Playwright and Chromium:

```bash
npm install --no-save playwright
npx playwright install chromium
```

Run against the actual Phase 72.3 preview URL:

```bash
node scripts/phase72-3-photography-qa.mjs https://YOUR-PHASE-72-3-PREVIEW-URL
```

Optional expanded tests:

```bash
node scripts/phase72-3-photography-qa.mjs https://YOUR-PHASE-72-3-PREVIEW-URL --screenshots --full-directory
node scripts/phase72-3-photography-qa.mjs https://YOUR-PHASE-72-3-PREVIEW-URL --all-profiles
```

The browser runner records image load status, failed image requests, alt text, photo credits, legacy miniature fallbacks, page errors and desktop/mobile results under `phase72-3-artifacts/results.json`. Screenshots are optional.

## 4. Live visual acceptance still required

The following cannot be certified from repository source alone:

1. Every Pexels and Wikimedia CDN URL returns a successful image response.
2. Every returned Commons photograph genuinely depicts the named resort or destination.
3. Photographer and licence links remain visible and usable at desktop and mobile sizes.
4. Hero and card crops retain the important subject on 390px and 1440px viewports.
5. All 101 directory cards and full resort profile heroes display the intended destination image or an honest editorial/unavailable state.
6. No legacy script overwrites the profile image after the new bridge loads.
7. Webcam and road-camera reference imagery is never confused with a live feed.
8. No non-photo interactions or resort data regressions occur.

**Preview deployment and browser execution have not yet been recorded.** The production site is unchanged and must not be treated as the Phase 72.3 test target.

## 5. Release gate

Phase 72.3 is source-complete for the corrections and test harness, but it is **not visually release-certified** until the browser runner completes against a deployed Phase 72.3 preview, image-to-destination matches are reviewed, failures are corrected and the user approves the release.

**Production:** unchanged.  
**Merge:** not performed.  
**Cloudflare deployment:** pending.
