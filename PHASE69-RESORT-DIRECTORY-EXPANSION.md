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
