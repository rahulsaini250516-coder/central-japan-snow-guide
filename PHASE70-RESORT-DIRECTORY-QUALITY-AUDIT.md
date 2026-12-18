# PHASE 70 — YUKITERRA JAPAN: COMPLETE RESORT DIRECTORY QUALITY & EXPERIENCE AUDIT

**Review date:** 18 December 2026  
**Baseline:** Phase 69.8 commit `763082200baa8798b939b1726305fa3e3c14bf67`  
**Branch:** `phase-70-directory-quality-audit`  
**Scope:** Static repository, canonical resort data, related datasets, asset references and experience-code review.

## Executive result

The canonical directory contains **101 unique resort records**. All 101 have unique IDs and names, valid numeric map coordinates, HTTPS official destination URLs, at least one profile source, a photo search query and a review date.

The core directory data passes the structural integrity checks performed for this audit. The principal issue is not malformed resort records; it is incomplete coverage in the supporting intelligence datasets. Missing supporting data must remain explicitly unknown and must never be represented as an operational fact.

## 1. Canonical directory integrity

| Check | Result |
|---|---:|
| Resort records | 101 |
| Unique IDs / unique names | 101 / 101 |
| Valid coordinates | 101 (100%) |
| HTTPS official destination URLs | 101 (100%) |
| Profile source coverage | 101 (100%) |
| Photo query coverage | 101 (100%) |
| Resorts with mountain statistics | 83 |
| Resorts with at least one webcam entry | 24 |
| Camera entries | 58 |
| Curated local photo fallbacks | 8 |
| Duplicate coordinates | 0 |

All resort records include a profile-source list and a review date. Numeric mountain statistics are not universally available; missing values are intentionally not fabricated.

## 2. Supporting intelligence coverage

| Dataset | Records | Coverage | Not yet captured |
|---|---:|---:|---:|
| Seasonal schedule/status | 37 / 101 | 36.6% | 64 |
| Operations observations | 37 / 101 | 36.6% | 64 |
| Ticket pricing | 37 / 101 | 36.6% | 64 |
| Official trail-map references | 14 / 101 | 13.9% | 87 |

### Required interpretation

- **Season:** A missing record means no schedule snapshot has been captured. A planned date is not proof that a resort is open.
- **Operations:** A missing record means no dated lift or snow observation is stored. The operator's current status remains authoritative.
- **Pricing:** A missing record means no comparable price was captured. Never estimate a price or borrow another resort's rate.
- **Trail maps:** Only verified operator trail-map records are listed. Do not invent trail geometry or imply that a missing map means a resort has no trails.

The Phase 52.4 profile provenance component was inspected. It has explicit fallback wording for missing operations, season and pricing records, and directs visitors to the resort source rather than manufacturing a value.

## 3. Photos and webcams

- All 101 resort records have a photo search query.
- Eight resorts have curated local photo fallbacks; the remaining resorts depend on dynamic image discovery.
- Twenty-four resorts contain at least one webcam record, for 58 camera entries.
- A camera link or thumbnail is not proof that a live stream is currently operating.

**Not certified in this static audit:** remote image availability, image-to-resort visual matching, image licensing metadata at runtime, webcam HTTP response, video playback or camera timestamp freshness.

## 4. Repository and application-shell checks

- All canonical and supporting JSON datasets parsed successfully during the audit.
- No duplicate resort IDs or exact display names were found.
- No invalid or missing resort coordinates were found.
- No orphan resort IDs were found in the season, operations, pricing or trail-map datasets.
- All local references extracted from `index.html` resolve in the repository tree (excluding the expected document-root `./` reference).
- All 187 service-worker precache references resolve in the repository tree.
- The Phase 60, 62, 64, 65, 66, 67 and 68 application scripts are referenced by the page and by the service-worker shell.

The repository has no root `package.json` or established automated browser test suite. A repeatable Node-based data and asset audit script is added in this phase.

## 5. Outstanding experience tests

These cannot be certified by static source inspection and remain release gates:

1. Desktop browser rendering and console-error review.
2. Mobile viewport layout, horizontal overflow and touch-target checks.
3. Directory search, prefecture/region/skill filters, sorting and pagination.
4. Opening each resort profile, including recently added Nagano destinations.
5. Resort location pins and individual map modal.
6. Photo search, fallback images, broken images and attribution display.
7. Webcam links, still-image refresh and video playback.
8. Seasonal, pricing and operations fallback states for resorts without records.
9. Trail-map, lift/piste explorer, route planner and mountain-intelligence feature integration.
10. Keyboard navigation, accessible names, focus visibility and reduced-motion behavior.
11. Service-worker update, offline shell and stale-cache recovery on desktop and mobile.

## 6. Recommended remediation order

**P0 — Release integrity**
- Run the new audit script on the development checkout.
- Perform browser and mobile regression on the actual Phase 70 preview.
- Verify the new 101-resort directory through search, profile and map workflows.

**P1 — Data completeness**
- Expand season and operating-status coverage using dated operator or official tourism sources.
- Expand price coverage only where a current comparable ticket product and date/season can be verified.
- Expand official trail-map coverage resort by resort; do not substitute community geometry for an operator map without a clear provenance label.

**P2 — Visual and media quality**
- Audit all 101 resort photos for correct resort identity, image quality and source/attribution.
- Verify all 58 camera entries and prioritize official live feeds with clear timestamps.
- Add curated fallbacks only when the image is genuinely matched to the resort and reuse rights are understood.

## 7. Release boundary

Phase 70 changes are isolated on `phase-70-directory-quality-audit`. The production website and Phase 69 branch remain unchanged. No preview deployment, pull request, merge or production deployment has been performed.

**Conclusion:** The 101-resort directory passes the static structural checks. It is not yet release-certified: the biggest remaining work is live browser/device regression and the staged completion of seasonal, operational, pricing, trail-map and media coverage.
