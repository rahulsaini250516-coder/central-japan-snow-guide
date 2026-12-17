# Phase 42 — Stage 3: Complete Homepage Transformation

**Project:** Toyama Central Snow Guide  
**Branch:** `main`  
**Release:** 42.0 / Stage 3  
**Date:** 17 December 2026

## Status

**Stage 3 is implemented in the repository source.** The homepage has been reorganised into a more deliberate editorial journey. This is not a claim that all ten stages of Phase 42, or production browser QA, are complete.

## New homepage story

The home route now presents its sections in this order:

1. **Cinematic hero** — new “Chase the snow. Discover Japan.” headline, destination introduction and two clear actions.
2. **Resort search** — existing search/filter controls retained directly after the hero.
3. **Destination discovery** — five photographic destination cards for Hokuriku, Niigata, Nagano, Gunma and Yamanashi.
4. **Regional snow outlook** — existing forecast summary retained as the data-led decision point.
5. **Mountain toolkit** — existing nine feature cards reframed around forecast, cameras, trail maps, mountain conditions, comparisons, nearby places, roads, trip costs and personal journal.
6. **Trip-planning story panel** — new visual transition to the smart ski-day matcher and trip planner.
7. **Regional discovery** — existing four-region navigation retained.
8. **Unazuki winter escape** — existing Toyama editorial feature retained.
9. **About** — existing project information retained.

## New destination cards and image assets

The destination cards use existing local, checked-in images, not newly invented remote URLs:

| Destination | Local asset |
|---|---|
| Hokuriku | `assets/resort-mini/iox-arosa.webp` |
| Niigata | `assets/resort-mini/myoko-suginohara.webp` |
| Nagano | `assets/resort-mini/hakuba-goryu.webp` |
| Gunma | `assets/resort-mini/kawaba.webp` |
| Yamanashi | `assets/resort-mini/fujiten.webp` |

The journey feature background reuses `assets/resort-mini/hakuba-happo.webp`. All six referenced files were confirmed to exist in the repository at implementation time.

## Visual implementation

Updated `phase42.css` with:
- An asymmetric, two-level destination-card composition on desktop.
- A clear editorial heading and explanatory copy.
- More photographic, edge-to-edge destination tiles.
- A consistent 3-column toolkit layout on desktop.
- A compact horizontal image-and-copy toolkit layout on mobile.
- A dark, full-width trip-planning story panel.
- Responsive tablet and mobile grid changes.
- Reduced-motion overrides for new destination-card effects.

## Japanese language support

The existing English/Japanese text translation layer in `app.js` now includes the new hero, destination section, region-card labels, toolkit heading, journey panel and CTA copy. The existing language toggle and localStorage preference mechanism are unchanged.

Traditional Chinese is still not implemented in the existing language layer. That remains a later Phase 42 requirement.

## Files updated in Stage 3

- `index.html` — homepage section composition, five destination cards, trip story panel, home-route section registration and hero text.
- `phase42.css` — responsive editorial homepage layouts and visual styling.
- `app.js` — Japanese translations for the new homepage content.
- `service-worker.js` — cache advanced to `toyama-central-snow-guide-phase42-stage3-homepage`.
- `VERSION.txt`, `README.md`, `release-manifest.json` — release documentation and stage status.

## Preservation checks

| Check | Result |
|---|---:|
| Existing route keys | 30 retained |
| Resort records | 37 retained |
| Duplicate HTML IDs | 0 |
| Invalid internal `?page=` links | 0 |
| New homepage sections registered on home route | 2 of 2 |
| New image paths checked | 6 of 6 exist |
| Phase 42 CSS braces | Balanced |
| Japanese dictionary entries | Added |
| Leaflet / Open-Meteo / trip tools | Existing integrations retained |
| Cloudflare deployment configuration | Not changed |

The new home sections are registered in the existing home route only. The rest of the route map and section identifiers remain intact.

## Not yet verified

- Real desktop and mobile rendering in a browser.
- Actual touch, keyboard and screen-reader behaviour.
- Whether all external photo and map providers load correctly on the deployed domain.
- Service-worker activation and stale-cache replacement on a real device.
- Live Open-Meteo data and Leaflet map interactions after deployment.
- Cloudflare publication of the latest commit.

## Next stages

- Stage 4: full photography audit and production image asset creation.
- Stage 5: resort discovery and profile redesign.
- Stage 6: redesign remaining route templates.
- Stage 7: interaction and motion system.
- Stage 8: responsive and multilingual optimisation, including Traditional Chinese.
- Stage 9: performance and accessibility review.
- Stage 10: functional and production browser QA.

**Conclusion:** The Stage 3 homepage transformation is committed to `main`. Existing application features and route ownership were preserved. Production sign-off remains pending browser QA.
