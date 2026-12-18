# PHASE 69 — YUKITERRA JAPAN: COMPLETE RESORT DIRECTORY EXPANSION

## Objective

Expand the existing YUKITERRA resort directory beyond its current 60 destination records, while preserving the existing resort profiles, discovery experience, maps, comparison tools, data-intelligence dashboard, seasonal data, operations data, trail-network data, and Phase 65–68 features.

This is a data-quality and discovery expansion, not a visual redesign that replaces existing functionality.

## Starting point

- Shared source of truth: `data/resorts.json`.
- Current baseline: 60 records across Toyama, Ishikawa, Fukui, Niigata, Nagano, Gifu, Gunma, Yamanashi, Tochigi and Shizuoka.
- Existing directory cards, search, filters, sorting, resort profiles and map consume the shared resort dataset.
- Separate datasets include `data/resort-season.json`, `data/resort-operations.json`, `data/resort-pricing.json` and `data/resort-trail-network.json`.
- Existing records must not be removed, renamed or have stable IDs changed.

## Geographic expansion priorities

1. Nagano — broaden beyond the current major destinations, using the official 2026–27 prefectural shared-lift-season-pass resort list as a discovery index.
2. Gifu — broaden coverage across Gujo, Takayama and Hida ski areas.
3. Gunma — add the Minakami, Katashina, Kusatsu and other verified ski-area clusters.
4. Niigata — identify missing operating ski areas beyond the existing records.
5. Toyama, Ishikawa and Fukui — include smaller local ski areas where current operation and identity can be verified.
6. Yamanashi and nearby Central Japan prefectures — include additional confirmed ski destinations where relevant to the site's travel scope.

The first expansion target is a meaningfully broader directory with at least 100 unique, currently identifiable ski destinations if the source audit supports that count. Do not pad the total with duplicate names, closed facilities, snow-play parks without lift-served skiing, or separate sectors that are already represented as one resort.

## Research and inclusion rules

For every new destination:

- Confirm the destination is a real ski area/resort and determine whether it is currently operating, seasonally operating, temporarily closed, or status unknown.
- Prefer the operator's official website. Use prefectural, municipal and official tourism sources for corroboration and location.
- Record the source URL and review date.
- Record a stable unique `id`, display name, prefecture, locality/area, region, latitude and longitude.
- Add difficulty levels, tags, descriptions, activities, official URL, destination type and mountain statistics only when supported by a source.
- Leave unknown values null or omit them according to the existing schema. Never invent lift counts, course counts, elevations, opening dates, ticket prices, webcams or trail-map URLs.
- Clearly distinguish operator-confirmed facts from official tourism-guide facts and secondary directory references.
- Do not label a resort open based only on a planned opening date.
- Do not treat a general homepage as a live webcam feed or direct trail map.
- Avoid duplicates and overlapping resort-area records. Where multiple ski areas share one lift-pass/operating identity, document the relationship rather than silently merging unrelated facilities.

## Directory experience

Audit the existing directory UI before changing it. Keep its current premium visual language and all existing card/profile behaviour.

Improve the directory so visitors can:

- Search by resort name in English and Japanese where known.
- Filter by prefecture and broader region.
- Filter by beginner, intermediate and advanced suitability.
- Filter by family-friendly features and selected activities.
- Filter by destination type (major resort, local ski area, snow park, etc.) using existing schema conventions.
- Sort by name, prefecture, elevation, vertical drop, course count and lift count, while handling missing values honestly.
- See the total number of matching resorts and the number of prefectures represented.
- Use a clear empty state and reset filters.
- Open the existing full resort profile directly from every card.
- Browse all results with responsive pagination or the existing load-more behaviour.

Do not display unknown statistics as zero. Do not imply a resort has a feature merely because its field is missing.

## Shared-data integration

- Keep `data/resorts.json` as the canonical resort identity/profile dataset.
- Add new IDs to related seasonal, operations, pricing or trail datasets only when those records can be supported by evidence and the schemas are understood.
- Missing related records must remain explicitly unknown; do not generate fake operational or price records just to make dataset lengths match.
- Ensure resort profiles, Snow Outlook, Mountain Forecast, Live Intelligence Centre, maps, comparison and trip-planner integrations continue to resolve by stable resort ID.
- Update the Phase 62 data-intelligence dashboard so its coverage totals are calculated dynamically from the expanded dataset.
- Update service-worker cache version and precache entries only if new assets or files are introduced.

## Visual direction

Create a premium editorial directory, not a generic grid of identical tiles:

- Strong regional navigation and prefecture grouping.
- High-quality resort imagery only when a reliable match exists; retain graceful fallback imagery.
- Clear resort identity, location and terrain-level indicators.
- Compact, readable factual highlights.
- Consistent card height and responsive grid.
- Mobile filters that are easy to open, use and clear.
- Avoid excessive badges, crowded metadata and unsupported claims.

## Validation requirements

1. Parse all changed JSON files.
2. Confirm every resort ID is unique.
3. Confirm every new coordinate is numeric and geographically plausible for its prefecture.
4. Check for duplicate names, duplicate coordinates and duplicate official URLs that may indicate duplicate records.
5. Confirm every new record has a traceable source and review date.
6. Confirm missing numeric facts remain unknown rather than zero.
7. Confirm all pre-existing 60 resort IDs remain present.
8. Confirm all existing related data joins continue to work.
9. Run JavaScript syntax checks for every changed script.
10. Test directory search, every filter, sorting, reset, load-more/pagination, map pins and direct resort-profile navigation.
11. Test desktop and mobile layouts.
12. Check that the existing homepage, Snow Outlook, Mountain Forecast, Live Intelligence Centre, trail maps, route planner and safety panels still work.
13. Do not merge to `main` or deploy to production as part of this phase. Use a separate preview and report exactly what has and has not been tested.

## Research starting references

- Nagano Prefecture / Go! NAGANO 2026–27 shared lift season ticket resort list:
  https://www.go-nagano.net/hubfs/2026-27Skiresortseasonliftticket.pdf
- JNTO Hokuriku-Shinetsu ski resort directory:
  https://www.japan.travel/en/sports/snow/hokuriku-shinetsu/ski-resorts/
- JNTO Gifu ski resort overview:
  https://www.japan.travel/en/destinations/tokai/gifu/gifu-ski-resorts/
- Gunma Official Tourist Guide — ski and snowboard opportunities:
  https://www.visit-gunma.jp/en/discover/stories-and-guides/wealth-of-world-class-skiing-snowboarding-opportunities/
- Yamanashi Official Tourism — ski areas:
  https://www.yamanashi-kankou.jp/zenryoku/en/other/ski.html
- Toyama City Official Tourism — ski resorts:
  https://www.toyamashi-kankoukyoukai.jp/en/feature/toyama-ski-resorts/

These are discovery and corroboration starting points, not blanket proof that every listed facility is currently operating.

## Deliverables

- Expanded canonical resort dataset with sourced new records.
- Improved directory browsing and filtering where the audit identifies gaps.
- Updated data-intelligence coverage counts.
- Updated phase report listing additions by prefecture, sources, exclusions and unresolved data.
- Validation report with exact counts and test results.

## Release boundary

Develop on `phase-69-resort-directory-expansion`, based on the Phase 68 development branch. Keep the separate Phase 68 production release candidate PR #56 unchanged. Create a separate Phase 69 pull request when implementation and validation are complete. Do not merge or deploy without explicit approval.


## Phase 69 implementation log — 18 December 2026

### Completed in the current development branch

- Added **Unazuki Snow Park (宇奈月スノーパーク)** as destination ID `unazuki-snow-park`, bringing the canonical directory from 60 to **61** records. Its official operator site and Toyama Prefecture ski-area guide are recorded in the profile sources. The prefectural guide supports the recorded 230 m vertical drop, 2 courses, 2 lifts and 1,100 m longest run; unknown mountain fields remain unfilled. Coordinates are based on the ski-area location record, not represented as a lift-station or parking coordinate.
- Added Japanese name and alias search support to the directory search corpus, retaining the existing English search behavior.
- Added a dynamic region selector alongside the existing prefecture and skill filters. It is populated from the canonical dataset and participates in the same filtering pipeline.
- Added `data/resort-directory-research-queue.json` with 40 discovery candidates from the Go! NAGANO 2026–27 shared lift-pass list. These candidates are explicitly **not** counted as confirmed directory resorts. Each requires duplicate-cluster, operator/status, location and coordinate verification before inclusion.

### Validation completed so far

- Parsed the canonical resort JSON after the addition.
- Confirmed 61 records and no duplicate IDs.
- Confirmed the new resort has a numeric map coordinate, official operator URL, official prefectural source URL and review date.
- Confirmed the region selector exists in the directory markup and the JavaScript filter pipeline includes region matching and reset behavior.

### Remaining before Phase 69 is complete

- Continue source-by-source verification of research-queue candidates and add only destinations meeting the inclusion rules.
- Run JavaScript syntax and full browser regression checks, including desktop/mobile and the connected resort features.
- Update release notes and prepare the combined Phases 65–69 release candidate only after those checks.


## Phase 69.1 implementation log — 18 December 2026

### Research and data-quality work completed

- Matched all 40 queued Nagano discovery candidates against the official Go! NAGANO 2026–27 shared lift season-pass resort list: https://www.go-nagano.net/hubfs/2026-27Skiresortseasonliftticket.pdf
- Added per-candidate evidence metadata and a scope caveat. Appearance on the shared season-pass list is evidence of inclusion in the official 2026–27 ski-area programme; it is not proof of current lift operation, exact map position, or a distinct resort identity where neighbouring areas share a resort cluster.
- Added further operator / official tourism evidence for six candidates: Togari Onsen, Tangram Ski Circus, Kurohime Kogen Snow Park, Iizuna Resort, Jigatake Ski Area and Sugadaira Kogen. The queue records addresses, source URLs and unresolved checks where available.
- No research-queue candidate was promoted into the canonical directory in this milestone. Coordinate and duplicate-cluster checks remain mandatory before inclusion.
- Removed stale hard-coded "60 ski resorts" copy from the homepage hero and SEO description. The live directory and hero count already derive from the canonical dataset at runtime, so the displayed total remains data-driven.
- Bumped the service-worker cache version to yukiterra-japan-phase69-1-directory-audit-r1 so clients fetch the updated directory copy and release assets.

### Current verified counts

- Canonical resort records: 61.
- Nagano discovery candidates checked against the official 2026–27 season-pass list: 40.
- Candidates with additional operator / official tourism evidence recorded: 6.
- New canonical resort records added in Phase 69.1: 0 (none passed all coordinate and duplicate-cluster gates in this milestone).

### Remaining

- Complete coordinate and distinct-identity verification for candidates with operator sources.
- Continue prefecture-by-prefecture source verification beyond Nagano to reach the 120-destination target without padding or duplicate resort sectors.
- Run JSON, JavaScript, directory, profile, map, connected-feature and mobile regression tests before a Phase 69 PR or deployment.


## Phase 69.2 implementation log — 18 December 2026

### Nagano candidate verification and canonical promotion

- Promoted **six** distinct Nagano ski destinations from the research queue into `data/resorts.json`: Jigatake Ski Area, Tangram Ski Circus, Kurohime Kogen Snow Park, Togari Onsen Ski Resort, Iizuna Resort and Sugadaira Kogen Snow Resort.
- Recorded English/Japanese display names, prefecture/locality, region, official operator or destination URL, coordinates and coordinate-source URLs, review date, and source-backed destination information.
- Cluster review: Tangram remains a distinct mapped resort adjacent to Madarao; Jigatake remains distinct from Kashimayari within the wider Hakuba region; Togari is separate from Nozawa Onsen; Kurohime and Iizuna are distinct mapped destinations; Sugadaira is represented as one destination comprising its Davos, Taro and Pine Beak areas.
- Did not fabricate lift counts, course counts, vertical drop, prices or webcams. Iizuna's official tourism listing describes 3 lifts and 12 courses, but those figures are not promoted to canonical mountain statistics pending current operator reconciliation.
- Togari's operator posted an opening-delay notice on 2026-12-16. The directory record explicitly tells visitors to recheck current status; it is not marked open.
- Updated the research queue with coordinates, coordinate-source URLs, operator URLs and cluster decisions for all six promoted candidates.

### Phase 69.2 validation

- Canonical resort count: 67 (previously 61; +6).
- Duplicate IDs: none.
- All six new records have numeric Nagano coordinates, an official destination URL, coordinate-source URL and review date.
- Related operations, pricing and trail-network datasets were not padded with invented records; their missing data remains unknown.
- Full browser regression, mobile visual checks and deployment preview remain pending.


## Phase 69.2 implementation log — additional Nagano verification — 18 December 2026

### Second verified group promoted

- Added five more distinct Nagano destinations: Yunomaru Ski Area, Takamine Mountain Park, YAMABOKU Wild Snow Park, Kitashiga Komaruyama Ski Resort and X-JAM Takaifuji.
- Added official operator URLs, source-backed locality, mapped coordinates and coordinate provenance, Japanese names, destination descriptions and review dates.
- Cluster checks: Yunomaru and Takamine are separate operators despite close proximity; Kitashiga Komaruyama remains distinct from nearby Ryuoo and X-JAM; X-JAM is recorded separately from Yomase within the Mt. Kosha operator group; YAMABOKU's Tacochi route is not treated as a second resort record.
- YAMABOKU's operator lists a 2026-12-19 opening target; Yunomaru's operator announced a delayed reopening target of 2026-12-19. Neither is asserted to be open before that date. Takamine's lift/course availability is variable and must be checked on its official site.
- No unsupported course, lift, elevation or pricing totals were inserted.

### Updated counts

- Canonical directory: 72 destinations (previously 67; +5 in this group).
- Phase 69.2 Nagano additions to date: 11.
- All new records include numeric Nagano coordinates, an official destination URL, a coordinate source and a review date.
- Daily operating status remains time-sensitive and is not inferred from season-pass eligibility.


### Phase 69.2 branch validation checkpoint

- Canonical JSON parses successfully and contains **72** records.
- All **61** baseline IDs from the Phase 69.1 commit remain present.
- The 11 newly promoted records have unique IDs and names, numeric coordinates within valid geographic ranges, official destination URLs, coordinate provenance and review dates.
- Full canonical ID scan: no duplicate IDs; no duplicate exact display names; no invalid numeric coordinates.
- Research queue: 40 Nagano candidates total; 11 promoted; 29 still awaiting source/identity/location review.
- Service-worker cache name is now `yukiterra-japan-phase69-2-nagano-directory-r1`.
- GitHub Actions returned no workflow runs for the latest push commit. No automated browser or CI test result is available from this branch checkpoint.
- No preview deployment, pull request, merge or production deployment was performed. Full browser, responsive, profile/map and connected-feature regression remains outstanding.


## Phase 69.3 implementation log — five more Nagano resorts — 18 December 2026

### Five verified candidates promoted

- Added **Takeshi Banshogahara Ski Area**, **Hijiri Kogen Ski Resort**, **Hakuba Cortina Snow Resort**, **Sakae Club Ski Area**, and **Snow Resort Romance no Kamisama**.
- Each record includes official operator or municipal source, Japanese and English display names, Nagano locality, mapped coordinates and coordinate provenance, review date, profile sources and cautious operating-status text.
- Cluster review: Hakuba Cortina is a distinct mapped ski area from Hakuba Norikura Onsen, but the resorts are lift-connected and share ticketing; their combined 28-course visitor experience is not attributed solely to Cortina. Romance no Kamisama is the former Kijimadaira Ski Resort and is distinct from the already-listed Makinoiri / The Kijima Snow Park destination.
- Current operation caveats: Ueda City/operator postponed Takeshi Banshogahara's planned 2026-12-19 opening on 2026-12-17 due to insufficient snow; Sakae Club also postponed its planned 2026-12-19 opening; Hakuba Cortina announced an opening delay through 2026-12-18; Kijimadaira Tourism Promotion Bureau had not yet confirmed Romance no Kamisama's opening date as of 2026-12-17. Hijiri Kogen operation is seasonal and weather-dependent.
- No webcams were invented. Romance no Kamisama has a third-party listing for an operator-managed still camera, but no direct feed URL was inserted.
- Numeric data included only where source-backed; combined Hakuba Norikura/Cortina statistics were explicitly not misattributed.

### Phase 69.3 counts and checks

- Canonical directory: 77 records (previously 72; +5).
- Nagano candidates promoted to canonical directory to date: 16 of 40.
- All five new records include numeric coordinates, official destination URL, coordinate source and review date.
- Daily operation remains time-sensitive; the records do not imply these resorts are open today.


## Phase 69.4 implementation log — five more Nagano resorts — 18 December 2026

### Five verified candidates promoted

- Added **Yomase Onsen Ski Resort**, **Saku Ski Garden Parada**, **Karuizawa Prince Hotel Ski Resort**, **Yachiho Kogen Ski Resort**, and **Chateraise Ski Valley Koumi**.
- Each record includes an official operator or destination URL, Nagano locality, Japanese and English names, mapped ski-area coordinates with provenance, review date, profile sources and cautious operating-status text.
- Cluster review: Yomase is separately identified from X-JAM Takaifuji even though a link lift connects them; their statistics are not combined. Saku Parada is one destination with North and South zones. Yachiho Kogen and Chateraise Ski Valley Koumi are separate operators and separately mapped ski areas.
- Current status caveats: Yomase's operator lists a planned 2026-12-23 start; Saku Parada's operator-issued announcement planned 2026-12-19; Karuizawa Prince Hotel's official page lists a tentative 2026-11-01 start; Yachiho's operator calendar lists 2026-11-30 to 2027-04-04; Chateraise Ski Valley Koumi postponed its planned 2026-12-19 opening on 2026-12-15 and was targeting around 2026-12-23. These schedule entries do not replace daily lift-status checks.
- No unverified webcam stream URLs were inserted. Official live-camera sections are noted where embedded, without inventing direct feed links. Unverified course/lift totals were left blank.

### Phase 69.4 counts and validation

- Canonical directory: **82 records** (previously 77; +5).
- Nagano candidates promoted: **21 of 40**.
- New records include numeric coordinates, official destination URLs, coordinate provenance and review dates.
- Daily operating status remains time-sensitive. The directory does not imply that every destination is open today.
- Browser, responsive, map/profile and connected-feature regression tests remain pending; no preview, pull request, merge or deployment was performed.


## Phase 69.5 implementation log — five Nagano Central Highlands resorts — 18 December 2026

### Five verified candidates promoted

- Added **Family Field Kirigamine Ski Area**, **Kurumayama Kogen SKYPARK Ski Resort**, **Shirakabako Royal Hill Ski Resort**, **Shirakaba 2in1 Ski Resort**, and **Shirakaba Kogen Kokusai Ski Resort**.
- Each record includes English/Japanese names, Nagano locality, official operator or destination URL, mapped coordinates with coordinate provenance, review date, profile sources and cautious operating-status text.
- Identity and cluster review: Family Field Kirigamine is the municipal ski facility now operated under the FAMILY FIELD Kirigamine brand. Kurumayama and Royal Hill are separate mapped ski areas. Shirakaba 2in1 and Shirakaba Kogen Kokusai remain separate resort records: they are approximately 7 km apart and share a lift ticket and shuttle, but the operator identifies and reports them separately. Their course/lift totals are not merged.
- Current status caveats: Family Field Kirigamine lists a planned 2026-12-24 opening; Kurumayama postponed its planned 2026-12-19 opening because of warm weather and rain; Royal Hill postponed its planned 2026-12-12 opening due to insufficient snow; 2in1 had opened on 2026-11-27 but its 2026-12-17 notice warned of poor slope conditions and limited group-related operation on 2026-12-18; Shirakaba Kogen Kokusai postponed its planned 2026-12-12 opening because warm weather prevented snowmaking. Daily public availability must be checked with the operator.
- No unverified direct webcam feeds were inserted. No unsupported course/lift totals were added.

### Phase 69.5 counts and validation

- Canonical directory: **87 records** (previously 82; +5).
- Nagano candidates promoted: **26 of 40**.
- All five new records have numeric coordinates, official destination URLs, coordinate provenance and review dates.
- No duplicate IDs or exact resort names; all coordinates are within valid geographic ranges.
- Service-worker cache key: `yukiterra-japan-phase69-5-nagano-highlands-directory-r1`.
- Browser, responsive, map/profile and connected-feature regression tests remain pending. No preview, pull request, merge or deployment was performed.


## Phase 69.6 implementation log — five Nagano resorts — 18 December 2026

### Five verified candidates promoted

- Added **Blanche Takayama Ski Resort**, **Pilatus Tateshina Snow Resort**, **Tateshina Tokyu Ski Resort**, **Fujimi Panorama Resort**, and **Fujimi Kogen Ski Resort**.
- Each canonical record includes English/Japanese identity, Nagano locality, official operator URL, numeric mapped coordinates with provenance, review date, profile sources and a cautious operating-status note.
- Identity and cluster review: Pilatus Tateshina and Tateshina Tokyu are separate ski areas despite their proximity; Fujimi Panorama and Fujimi Kogen are distinct destinations and are not combined. No cross-resort course/lift statistics were merged.
- Current opening caveats: Blanche Takayama's operator moved the planned opening to 2026-12-26; Pilatus Tateshina postponed its planned 2026-12-19 ski opening again on 2026-12-17 with no replacement date in that notice; Tateshina Tokyu's operator lists a 2026-12-18 seasonal start and published an opening announcement, but daily lift/course status still needs checking; Fujimi Panorama's latest located operator notice moved the planned start to 2026-12-19, with no later official update confirmed in this review; Fujimi Kogen's official calendar lists a planned 2026-12-19 start. All dates remain subject to operator updates and safe snow conditions.
- No unverified direct webcam stream URLs were inserted. Unsupported course/lift totals were left blank; only operator/tourism-source-backed headline facts were retained.

### Phase 69.6 counts and validation

- Canonical directory: **92 records** (previously 87; +5).
- Nagano candidates promoted: **31 of 40**; 9 remain in the research queue.
- All five new records include numeric coordinates, official destination URLs, coordinate provenance and review dates.
- Service-worker cache key: `yukiterra-japan-phase69-6-nagawa-tateshina-fujimi-directory-r1`.
- Browser, responsive, map/profile and connected-feature regression tests remain pending. No preview deployment, pull request, merge or production deployment was performed.


## Phase 69.7 implementation log — five southern Nagano resorts — 18 December 2026

### Five verified candidates promoted

- Added **Heavens Sonohara Snow World**, **Jibuzaka Kogen Ski Resort**, **Hiraya Kogen Ski Resort**, **Yabuhara Kogen Ski Resort**, and **Kiso Fukushima Ski Resort**.
- Each record includes English/Japanese identity, Nagano locality, official operator URL, numeric OpenStreetMap-derived ski-area coordinates with provenance, review date, profile sources and cautious current-season operating-status text.
- Identity review: Heavens Sonohara, Jibuzaka and Hiraya are three separately mapped ski areas in southern Nagano; Yabuhara Kogen and Kiso Fukushima are separately mapped ski areas in Kiso. Their course/lift statistics are not combined.
- Opening caveats: Heavens Sonohara postponed its planned 2026-12-19 ski opening; the latest surfaced resort information lists 2026-12-24 as a provisional target. Jibuzaka postponed its planned opening on 2026-12-15 with no replacement date in that notice. Hiraya Kogen postponed its planned 2026-12-19 opening because of insufficient snow and had not announced a new date in the latest notice reviewed. Yabuhara Kogen postponed its planned 2026-12-19 opening and is targeting 2026-12-25. Kiso Fukushima postponed its planned 2026-12-19 opening due to warm weather and is aiming for an opening before year-end. Daily operator updates remain authoritative.
- No unverified direct webcam stream URLs were inserted. Course/lift totals were left blank unless reconciled to operator material.

### Phase 69.7 counts and validation

- Canonical directory: **97 records** (previously 92; +5).
- Nagano candidates promoted: **36 of 40**; 4 remain in the research queue.
- All five new records include numeric coordinates, official destination URLs, coordinate provenance and review dates.
- Service-worker cache key: `yukiterra-japan-phase69-7-southern-nagano-directory-r1`.
- Browser, responsive, map/profile and connected-feature regression tests remain pending. No preview deployment, pull request, merge or production deployment was performed.


## Phase 69.8 implementation log — final four Nagano resorts — 18 December 2026

### Four verified candidates promoted

- Added **Ontake Ski Resort**, **Asahi Prime Ski Area**, **Nomugi Pass Ski Resort**, and **Mt. Norikura Snow Resort**.
- Each record includes English/Japanese identity, Nagano locality, official operator URL, numeric mapped coordinates with provenance, review date, profile sources and a cautious current-season operating-status note.
- Identity review: Ontake is a distinct ski area in Otaki Village, separate from Kiso Fukushima and Yabuhara Kogen. Asahi Prime is a distinct ski area in Asahi Village. Nomugi Pass and Mt. Norikura are separate ski areas in Matsumoto's Nagawa and Norikura Kogen districts; their terrain and statistics are not combined.
- Source-backed stats only: Nomugi Pass records the 730 m vertical drop, 12 courses and 4,000 m longest run listed by Matsumoto City tourism. Mt. Norikura records the official operator's 2,000 m summit, 500 m vertical drop, 16 courses and 5,000 m longest run. Unverified totals remain blank.
- Opening caveats: Ontake's operator postponed the planned opening again to 2026-12-24 on 2026-12-17; Asahi Village postponed the planned 2026-12-19 opening due to insufficient cold for snowmaking and gave no replacement date; Nomugi Pass's previously announced 2026-12-18 opening could not be confirmed against an accessible current operator update; Mt. Norikura's operator page on 2026-12-18 said it would open when preparations were complete after postponement for insufficient snow. Daily operator status remains authoritative.
- No direct webcam feed URLs were invented. Official camera sections are noted only where the operator advertises them.

### Phase 69.8 counts and validation

- Canonical directory: **101 records** (previously 97; +4).
- Nagano discovery queue: **40 of 40 candidates promoted**; no unresolved candidates remain in this queue.
- All four new records have numeric coordinates, official destination URLs, coordinate provenance and review dates.
- Service-worker cache key: `yukiterra-japan-phase69-8-nagano-directory-complete-r1`.
- Browser, responsive, map/profile and connected-feature regression tests remain pending. No preview deployment, pull request, merge or production deployment was performed.
