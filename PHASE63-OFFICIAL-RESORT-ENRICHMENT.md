# Phase 63 — YUKITERRA Official Resort Information Enrichment

## Purpose
Enrich existing resort profiles with traceable mountain and facility information. This phase prioritises Toyama and Niigata and preserves the Phase 62 rule that recorded coverage is not an accuracy certification.

## Data additions

### Toyama — Toyama Prefecture official ski-area guide (January 2026)
Source: https://www.pref.toyama.jp/shared/site_sportslink/documents/ski.pdf

- Tateyama Sanroku: 7 lifts, longest run 3,000 m, maximum gradient 32°.
- Awasuno: 225 m vertical drop, 5 courses, 2 lifts, longest run 1,000 m.
- Ushidake Onsen: 320 m vertical drop, 3 courses, 3 lifts, longest run 2,000 m.
- Tonami Yumenotaira: 3 courses, 1 lift, maximum gradient 30°.

Only figures explicitly stated in the prefectural guide were added or refreshed. Other pre-existing values were not treated as newly verified by this source.

### Niigata — Discover Niigata official tourism references
- Naeba: 24 courses, approximately 900 m vertical drop, 3 gondolas. https://discover-niigata.com/travel-guide/12376/
- Maiko: 26 courses, longest run 6,000 m. https://discover-niigata.com/things-to-do/10694/
- Cupid Valley: 12 courses, longest run 4,000 m. https://discover-niigata.com/things-to-do/10711/
- Lotte Arai: 14 courses. https://discover-niigata.com/things-to-do/15500/

These are official tourism-guide figures, not a substitute for the operator's current-season trail map. The profile source labels explicitly retain that distinction; current operator information should be checked before treating figures as season-current.

## Data integrity
- No webcam URLs, live statuses, trail-map URLs, ticket prices, opening dates or difficulty percentages were inferred.
- Existing fields not directly supported by the cited source were preserved but are not newly certified by this phase.
- Source URLs and review dates are recorded on each updated profile.
- A source link indicates provenance, not proof that a value remains current.

## Validation
- Shared resort dataset parsed as JSON.
- Destination IDs and the 60-record directory were preserved.
- Eight destination records enriched: four Toyama and four Niigata.
- No new destinations added; seasonal, operations and pricing datasets were not changed.
- No live browser QA or Cloudflare deployment performed.

## Next research batch
Continue with operator-published trail maps and lift/course details for remaining Niigata resorts, then Nagano and Gifu. Resolve conflicting secondary-source figures before changing existing numeric values.
