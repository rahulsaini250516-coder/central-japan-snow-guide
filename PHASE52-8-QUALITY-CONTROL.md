# YUKITERRA JAPAN — Phase 52.8
## Full Resort Profile Quality-Control Plan

**Phase type:** Quality control, regression verification and defect correction only.  
**Base:** Phase 52.7 — Data Integrity & Visual QA.  
**Scope:** Existing resort-profile experience and the shared features it depends on.  
**Non-goal:** No redesign, new dashboard modules, new product features, framework, dependency, build system or deployment-configuration change.

## 1. Release objective

Verify the integrated Phase 52.5–52.7 resort-profile work across all 37 resort records. Identify and correct reproducible defects while preserving the existing visual design, data model, routes and interactions. A check is not a pass merely because the relevant source file exists or parses.

## 2. Test inventory — all 37 resorts

For every record in `data/resorts.json`, open its actual profile and record the resort ID/name and result for each applicable check:

- [ ] Correct resort identity, prefecture/region and profile route.
- [ ] Hero image loads; image is relevant to the destination or clearly labelled fallback/illustration is shown.
- [ ] Image credit/source link corresponds to the image actually displayed; no broken or malformed image URL.
- [ ] Related-resort cards show the correct destination identity and do not silently substitute unrelated imagery.
- [ ] Missing image state is legible and does not leave a blank/black media panel.
- [ ] Webcam section distinguishes a real camera/live feed from a resort photograph, poster or unavailable camera. Never label a still photo as live.
- [ ] Sources section appears once, at the intended full-width location; verification/provenance details are nested inside it.
- [ ] Source links are usable and clearly distinguish operator-published information from third-party comparisons.
- [ ] Prices, season dates, operating observations and mountain statistics match the stored record and its cited source context. Missing values remain missing/not verified; do not infer zero, free, open or closed.
- [ ] No duplicate profile sections, clipped text, horizontal overflow or broken controls.

Use a result of **PASS**, **FAIL**, **NOT APPLICABLE**, or **NOT VERIFIED**. A source link existing is not proof that its content is current.

## 3. Shared-feature regression

Run these checks from the integrated site, not isolated phase files:

- [ ] Homepage loads and resort discovery search/filter/sort still work.
- [ ] Every one of the 37 resort cards opens the matching profile.
- [ ] Browser back/forward navigation returns to the expected view.
- [ ] Resort favourites, compare selection and related-resort links still work.
- [ ] Weather/forecast panels load or show a truthful unavailable/error state.
- [ ] Trail-map directory and full-size 3D terrain explorer open the selected resort; 2D fallback is clearly identified when used.
- [ ] Webcam destinations and official resort links open the intended source.
- [ ] English, Japanese and Simplified Chinese switching remains functional where supported.
- [ ] Mobile navigation, PWA/offline shell and existing trip tools remain usable.
- [ ] No new uncaught JavaScript errors, failed same-origin assets, duplicate IDs or broken internal routes.

Do not mark third-party services as passed solely because the local interface renders. Record network/service failures separately from application defects.

## 4. Responsive and accessibility matrix

Inspect the same representative profile set (at minimum one Toyama resort, one non-Toyama resort, one resort with rich sourced data, and one with missing/limited data) at:

| Viewport class | Suggested viewport | Required checks |
|---|---:|---|
| Desktop | 1440 × 900 | Dashboard hierarchy, media proportions, grid alignment, no clipped modules |
| Tablet | 768 × 1024 | Column reflow, readable source cards, no horizontal page overflow |
| Mobile | 390 × 844 | Single-column flow, readable labels, touch controls, no overlapping media/text |
| Narrow mobile | 360 × 800 | No clipped controls, headings or source links |

Also verify keyboard focus visibility, meaningful image alternatives, labelled controls, logical heading order, zoom/text scaling and reduced-motion behaviour. Automated checks are indicators; manually inspect actual keyboard and screen-reader-relevant semantics.

## 5. Data and asset integrity

- [ ] Confirm exactly 37 unique resort IDs remain in `data/resorts.json`.
- [ ] Check required identity fields and valid coordinate ranges.
- [ ] Check that every local image/CSS/JS asset referenced by the active page and service-worker app shell exists.
- [ ] Check image URLs and source/credit metadata for malformed values; perform HTTP/image-content spot checks where network access is available.
- [ ] Check source links use valid HTTPS URLs where applicable.
- [ ] Confirm the Phase 52.7 IOX-AROSA ¥5,500 seasonal comparison benchmark and ¥5,000 ordinary-day operator-published ticket remain separately described with their respective sources. Do not collapse them into one price.
- [ ] Confirm cache revision and precache entries include the active Phase 52.5, 52.6, 52.7 and 52.8 assets only when those assets are actually referenced.

## 6. Defect handling

For every failure, record:
1. Resort ID/route or shared feature.
2. Browser, viewport and language.
3. Reproduction steps.
4. Expected result and actual result.
5. Console/network evidence where available.
6. Severity: **Critical** (blocks core use or materially false information), **Major** (feature broken or significant layout failure), **Minor** (non-blocking presentation/accessibility issue).
7. Fix and retest result.

Fix only reproducible defects within this scope. Do not make speculative data changes or broad visual adjustments. Preserve the existing design unless a visual defect prevents correct use.

## 7. Release gates

Phase 52.8 is complete only when:

- All 37 resort profiles have an explicit recorded outcome; no silent omissions.
- No open Critical or Major defects remain.
- Shared-feature regression passes, or any external-service limitation is explicitly documented.
- Desktop, tablet and mobile checks are recorded. If a real browser/device or deployed preview was unavailable, mark that check **NOT VERIFIED**—never claim visual QA passed.
- Static checks (JavaScript syntax, CSS structure, JSON parsing, local asset references, duplicate IDs/routes and service-worker entries) are rerun after the final fix.
- The report distinguishes repository/static validation from live browser, external-service and Cloudflare deployment verification.

## 8. QA results record

Complete this table during execution; do not pre-fill results as passed.

| Area | Coverage | Result | Evidence / defect reference |
|---|---|---|---|
| Resort profiles | 37/37 | NOT VERIFIED | Pending integrated browser pass |
| Shared feature regression | Listed in §3 | NOT VERIFIED | Pending |
| Desktop | 1440 × 900 | NOT VERIFIED | Pending |
| Tablet | 768 × 1024 | NOT VERIFIED | Pending |
| Mobile | 390 × 844 and 360 × 800 | NOT VERIFIED | Pending |
| Accessibility | Keyboard, labels, alt, zoom, motion | NOT VERIFIED | Pending |
| Static integrity | JS/CSS/JSON/assets/routes/cache | NOT VERIFIED | Pending |
| Cloudflare preview/production | Deployed integrated build | NOT VERIFIED | Pending deployment and live review |

**Important:** This document defines the required test protocol. Its presence in the repository does not mean the browser, device, external-service or deployment tests have been executed.
