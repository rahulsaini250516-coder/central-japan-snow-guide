# Phase 52.8 — QA Execution Results

**Execution date:** 2026-12-18  
**Test target:** Integrated source after merged PRs #33, #34 and #35; branch `phase-52-7-data-integrity-visual-qa`.  
**QA disposition:** **INCOMPLETE — DO NOT MERGE PR #36 YET.**

## 1. Repository/static checks

| Check | Result | Evidence |
|---|---|---|
| `data/resorts.json` parses | PASS | Parsed directly from GitHub branch source |
| Resort count | PASS | 37 records |
| Unique, non-empty resort IDs | PASS | 37 unique IDs |
| Latitude/longitude range | PASS | All records within valid geographic ranges |
| Recorded HTTP(S) URL format | PASS | 320 URL-like fields checked; all recorded URLs use HTTPS and have no whitespace |
| Phase 52.5, 52.6 and 52.7 JavaScript syntax | PASS | Parsed all three scripts using JavaScript syntax compilation |
| Inline script in `index.html` | PASS | Parsed successfully |
| Phase 52.5, 52.6 and 52.7 CSS brace balance | PASS | All files balanced; no premature closing brace |
| Local JS/CSS references in `index.html` | PASS | 79 references checked against repository tree; none missing |
| Service-worker local asset references | PASS | 132 candidate references normalized and checked; none missing |
| `release-manifest.json` parses | PASS | JSON parse successful |
| `resort-pricing.json` parses | PASS | JSON parse successful |
| IOX-AROSA ¥5,000 ordinary-day ticket value | PASS | Operator-published ordinary-day value retained in pricing data |
| IOX-AROSA ¥5,500 comparison value | NOT VERIFIED | The pricing dataset contains other ¥5,500 fields; this static check does not establish the separate comparison benchmark and its provenance are correctly rendered |

## 2. Resort profile coverage

All 37 records were enumerated from the integrated `data/resorts.json`. The live profile checks below are explicitly **NOT VERIFIED** because the deployed site could not be reached from this execution environment. No resort is being reported as visually passed based only on source inspection.

| Resort ID | Resort | Result | Evidence / limitation |
|---|---|---|---|
| iox-arosa | IOX-AROSA | NOT VERIFIED | Live profile render unavailable in this QA session |
| tateyama-sanroku | Tateyama Sanroku Ski Area | NOT VERIFIED | Live profile render unavailable in this QA session |
| ushidake-onsen | Ushidake Onsen Ski Resort | NOT VERIFIED | Live profile render unavailable in this QA session |
| taira-ski | Taira Ski Area | NOT VERIFIED | Live profile render unavailable in this QA session |
| gokayama-io | Gokayama Ski Area | NOT VERIFIED | Live profile render unavailable in this QA session |
| ichirino | Hakusan Ichirino Onsen Ski Resort | NOT VERIFIED | Live profile render unavailable in this QA session |
| senjagaoka | Hakusan Seymour Ski Resort | NOT VERIFIED | Live profile render unavailable in this QA session |
| ski-jam-katsuyama | Ski Jam Katsuyama | NOT VERIFIED | Live profile render unavailable in this QA session |
| fukui-washigatake | 福井和泉スキー場 (Fukui Izumi) | NOT VERIFIED | Live profile render unavailable in this QA session |
| lotte-arai | Lotte Arai Resort | NOT VERIFIED | Live profile render unavailable in this QA session |
| naeba | Naeba Ski Resort | NOT VERIFIED | Live profile render unavailable in this QA session |
| gala-yuzawa | GALA Yuzawa Snow Resort | NOT VERIFIED | Live profile render unavailable in this QA session |
| kagura | Kagura Ski Resort | NOT VERIFIED | Live profile render unavailable in this QA session |
| ishuchi-maruyama | Ishiuchi Maruyama Ski Resort | NOT VERIFIED | Live profile render unavailable in this QA session |
| myoko-akakura | Akakura Onsen Ski Resort | NOT VERIFIED | Live profile render unavailable in this QA session |
| myoko-suginohara | Myoko Suginohara Ski Resort | NOT VERIFIED | Live profile render unavailable in this QA session |
| maiko | Maiko Snow Resort | NOT VERIFIED | Live profile render unavailable in this QA session |
| hakuba-happo | Hakuba Happo-One | NOT VERIFIED | Live profile render unavailable in this QA session |
| hakuba-goryu | Hakuba Goryu | NOT VERIFIED | Live profile render unavailable in this QA session |
| hakuba-47 | Hakuba 47 Winter Sports Park | NOT VERIFIED | Live profile render unavailable in this QA session |
| tsugaike | Tsugaike Mountain Resort | NOT VERIFIED | Live profile render unavailable in this QA session |
| iwatake | Hakuba Iwatake Mountain Resort | NOT VERIFIED | Live profile render unavailable in this QA session |
| nozawa | Nozawa Onsen Snow Resort | NOT VERIFIED | Live profile render unavailable in this QA session |
| shiga-kogen | Shiga Kogen Mountain Resort | NOT VERIFIED | Live profile render unavailable in this QA session |
| madarao | Madarao Mountain Resort | NOT VERIFIED | Live profile render unavailable in this QA session |
| ryuo | Ryuoo Ski Park | NOT VERIFIED | Live profile render unavailable in this QA session |
| takasu | Takasu Snow Park | NOT VERIFIED | Live profile render unavailable in this QA session |
| dynaland | Dynaland | NOT VERIFIED | Live profile render unavailable in this QA session |
| winghills | Winghills Shirotori Resort | NOT VERIFIED | Live profile render unavailable in this QA session |
| hirugano | Hirugano Kogen Ski Resort | NOT VERIFIED | Live profile render unavailable in this QA session |
| marunuma | Marunuma Kogen Ski Resort | NOT VERIFIED | Live profile render unavailable in this QA session |
| kawaba | Kawaba Ski Resort | NOT VERIFIED | Live profile render unavailable in this QA session |
| tanigawadake | Tanigawadake Tenjindaira | NOT VERIFIED | Live profile render unavailable in this QA session |
| fujiten | Fujiten Snow Resort | NOT VERIFIED | Live profile render unavailable in this QA session |
| kamui-misaka | Kamui Misaka Snow Resort | NOT VERIFIED | Live profile render unavailable in this QA session |
| hunter-mountain | Hunter Mountain Shiobara | NOT VERIFIED | Live profile render unavailable in this QA session |
| mt-jeans | Mountain Resort Mount Jeans Nasu | NOT VERIFIED | Live profile render unavailable in this QA session |

## 3. Shared-feature, responsive and accessibility checks

| Area | Result | Reason |
|---|---|---|
| Homepage and discovery interactions | NOT VERIFIED | Requires a running browser |
| All 37 profile routes and navigation | NOT VERIFIED | Requires a running browser |
| Back/forward, favourites, compare, related links | NOT VERIFIED | Requires interactive browser testing |
| Weather/forecast runtime and error states | NOT VERIFIED | External service and browser runtime not exercised |
| 3D terrain map and 2D fallback | NOT VERIFIED | WebGL, map tiles and interaction not exercised |
| Webcam links and live/still distinctions | NOT VERIFIED | Destination/feed rendering not exercised |
| Language switching | NOT VERIFIED | Interactive browser testing not exercised |
| PWA/offline and trip tools | NOT VERIFIED | Browser/service-worker runtime not exercised |
| Desktop 1440×900 | NOT VERIFIED | No browser viewport available |
| Tablet 768×1024 | NOT VERIFIED | No browser viewport available |
| Mobile 390×844 and 360×800 | NOT VERIFIED | No browser viewport available |
| Keyboard, screen-reader semantics, zoom and reduced motion | NOT VERIFIED | Requires manual browser/accessibility inspection |
| Cloudflare preview/production | NOT VERIFIED | No deployment status or live response was available |

## 4. Environment limitation

- Opening the previously used site URL through the available web viewer returned an inaccessible-site error.
- A direct network request from the execution container failed at DNS resolution.
- The repository exposes no GitHub Actions workflow runs for this repository at the time of inspection.
- Therefore, no browser console, network panel, screenshot, real viewport, third-party service or Cloudflare deployment result could be collected.

## 5. Release decision

**PR #36 must remain open.** Static source checks passed, but the required integrated browser/device QA and Cloudflare verification have not been performed. The 37 profile rows are accounted for, but all are NOT VERIFIED rather than PASS. There is no evidence to certify that Critical/Major runtime or visual defects are absent.

Next required step: provide a reachable Cloudflare preview/production URL or a browser-accessible preview environment, then execute the 37-profile and shared-feature regression matrix before approving and merging PR #36.

## 6. Cloudflare preview configuration follow-up (2026-12-18)

- Confirmed in the Cloudflare dashboard that this Worker is connected to this GitHub repository.
- Production branch remains `main`; production build is enabled.
- Cloudflare's `Previews Base` setting shows **Builds for Preview branches: ON**, with preview command `npx wrangler preview` and root directory `/`.
- This confirms preview builds are configured, but it does not prove that a preview deployment has completed or provide a preview URL.
- The production deployment visible in the dashboard was still labelled Phase 43. Do not treat it as the Phase 52.7/52.8 build.
- Live QA remains NOT VERIFIED until the preview deployment is visible and its URL can be opened and tested.
