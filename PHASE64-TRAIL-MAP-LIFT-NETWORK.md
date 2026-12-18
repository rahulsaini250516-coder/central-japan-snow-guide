# Phase 64 — YUKITERRA Resort Trail Map & Lift Network Intelligence

## Purpose
Add an operator-first map and lift-network layer to the existing Trail Maps page and individual resort profiles. Preserve the existing 3D terrain explorer and its OpenStreetMap-derived piste/lift geometry.

## Operator references recorded
- Naeba — https://www.princehotels.com/en/ski/naeba/ (2026–27 operator trail guide; named runs, difficulty, slope angles and lengths).
- Kagura — https://www.princehotels.com/en/ski/kagura/ (2026–27 operator guide; Kagura, Tashiro and Mitsumata areas, named trails and trail lengths).
- Ishiuchi Maruyama — https://ishiuchi.or.jp/en/winter/ski/lift-course/ (operator lift/course guide; named lifts and numbered courses).
- Lotte Arai — https://app.lottehotel.com/arai-resort/en/snow/slopes-map (operator slope-map page).
- Existing official references are retained for Hakuba Happo-One, Hakuba Goryu/Hakuba47, Tsugaike, Shiga Kogen, Ryuoo, Dynaland, Winghills, Marunuma and Kawaba.

## Data model
A new `data/resort-trail-network.json` file records resort ID, prefecture, official map/guide URL, map type, source label, reference period, trail detail note and documented lift-network information.

The dataset deliberately distinguishes:
- downloadable map / operator map page / course guide / conditions page;
- static lift inventory versus live lift operation;
- operator-sourced trail details versus OSM geometry used by the existing 3D terrain explorer.

Ishiuchi's operator page lists 13 lift-list rows; one row combines C-2/C-3, representing two separately named lifts. The dataset explains this distinction rather than presenting a misleading count as a live operating total.

## User experience
- New Phase 64 intelligence panel appears at the top of the existing Trail Maps page.
- Search and prefecture filters for the sourced operator map index.
- Each card identifies the map type, source, reference period and known network notes.
- Full resort profiles receive a Phase 64 operator-map / lift-network panel when a matching curated record exists.
- Existing 3D Mountain Explorer remains in place below the new intelligence panel.

## Data integrity
- No lift operating states, piste coordinates, lift counts or current open/closed statuses are invented.
- Missing map links remain absent; not all 60 resorts are represented in this first curated operator-reference batch.
- The 3D terrain engine continues to label OpenStreetMap as community mapping and not operator-certified.
- A map/guide URL is a reference, not proof of current availability, safety or operation.

## Validation
- Dataset JSON parsed; unique resort IDs; all map URLs are HTTP(S).
- JavaScript syntax checked.
- Existing 3D trail-map engine and route preserved.
- No live browser QA or Cloudflare deployment performed.
