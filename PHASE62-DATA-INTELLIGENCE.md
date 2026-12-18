# Phase 62 — YUKITERRA Resort Data Intelligence

## Purpose

Provide a transparent, dataset-driven view of information coverage across the 60 destinations in `data/resorts.json`. The page is available at `?page=data-intelligence` and is linked from the Explore navigation menu.

This is a coverage audit, not a certification service. A URL being present does not prove that the linked page is current, accurate, or operated by the resort.

## Coverage index

The index checks eight fields, each contributing one point:

1. Latitude and longitude are recorded.
2. An official or destination link is recorded.
3. At least one profile source reference is recorded.
4. At least four positive numeric mountain-stat fields are recorded and a statistics source URL is present.
5. A complete beginner / intermediate / advanced difficulty breakdown is recorded.
6. A direct trail-map URL is recorded.
7. At least one camera URL is recorded in the `webcams` array. A generic resort homepage URL in `webcamUrl` is not counted as a camera feed.
8. A guide review date is recorded.

The resulting value is displayed as recorded coverage out of 8. It is not a quality score or accuracy rating.

## Separate datasets

Season schedules, dated operation records and ticket prices are read from their existing shared datasets. They are displayed as separate coverage dimensions; no new records are inferred or fabricated.

## Current audit snapshot

Calculated from the Phase 62 branch's current shared data:

- 60 destination records.
- Average recorded coverage: 5.28 / 8.
- 17 destinations with 7–8 recorded checks.
- 43 destinations with 4–6 recorded checks.
- 0 destinations with 0–3 recorded checks.
- 28 destinations with at least four numeric mountain-stat fields and a statistics source URL.
- 12 direct trail-map URLs.
- 24 destinations with an actual camera URL in the webcam list.
- 37 seasonal records, 37 operation records and 37 pricing records.

These are coverage counts only. They do not mean every linked statistic, camera, price or operating notice has been independently rechecked.

## Research queue

The dashboard filters by:
- Incomplete mountain-stat coverage or missing statistics source.
- Missing direct trail-map URL.
- Missing actual webcam URL.
- Fewer than two profile source references.
- Missing review date, basic data-quality label or non-verified mountain-stat status.
- Missing seasonal, dated operations or ticket-price record.

The CSV export includes only the currently filtered destinations and records the presence/absence of source fields. It does not export personal information.

## Resort profile integration

Each full resort profile receives a Phase 62 panel listing the eight mountain-stat fields, the statistics source and reference period, direct trail-map URL, webcam reference count, profile source links and guide review date.

## Source policy

- Resort / operator pages are preferred for current lift, course, price, schedule and facility facts.
- Prefectural, municipal and official tourism sources are useful for destination identity, location and public notices.
- Independent ski directories and map datasets are secondary references and should be labelled as such.
- No statistic is filled merely to improve the coverage index.
- Missing information means not recorded in YUKITERRA; it does not mean the resort lacks the facility or service.

## Validation

- `phase62.js` passes JavaScript syntax parsing.
- 60 unique destination records are read from the shared dataset.
- Seasonal, operations and pricing records are matched by destination ID.
- The operations dataset is an array and is normalized to an ID lookup for the audit.
- Only `webcams[].url` entries count as camera listings; a generic `webcamUrl` homepage is not treated as a feed.
- Search, prefecture, issue and sort controls, profile links and CSV export are wired.
- The new page, navigation route, profile panel, stylesheet and service-worker cache entries are present.
- No live browser QA or Cloudflare deployment has been performed.
