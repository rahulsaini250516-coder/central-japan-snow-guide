# Phase 41 — Homepage Destination Photography Refresh

**Project:** Toyama Central Snow Guide  
**Repository:** `rahulsaini250516-coder/central-japan-snow-guide`  
**Branch:** `main`  
**Release:** 41.0  
**Date:** 17 December 2026

## Why this phase was necessary

The prior Phase 39 and Phase 40 commits changed styling, carousel behaviour and resort-photo cache logic, but did not replace the homepage's actual image sources. That did not meet the user's earlier requirement to change the website images and improve the nine-card feature section. Phase 41 corrects that omission.

## Actual image changes

### Hero slideshow

| Destination | Previous photograph | Replacement |
|---|---|---|
| IOX-AROSA, Toyama | IOX-AROSA (6984536175).jpg | IOX-AROSA (8360433999).jpg — different winter panorama |
| Fujiten / Mount Fuji, Yamanashi | Mt. Fuji from Fujiten (1), 27 Dec 2006 | View of Mount Fuji from Fujiten, 30 Mar 2009 |
| Tateyama Snow Wall, Toyama | 2022 IMG_2206 | National Park Tateyama Snow Wall, 2 May 2015 |

### Nine-card feature section

| Feature card | Previous photograph | Replacement |
|---|---|---|
| Webcams / GALA Yuzawa | Gala Yuzawa 01.jpg | Gala Yuzawa 04.jpg — view from the gondola |
| Compare resorts / Naeba | Naeba Ski Resort 01.JPG | Naeba Ski Resort (6788805622).jpg — different wide ski-area view |
| Nearby guide / Ainokura | Gassho-zukuri hotel near Akiba Shrine in Shirakawa, Gifu | Road with thick snow in Ainokura, Gokayama, Nanto, Toyama (2015) |

The other six feature-card images remain destination-relevant and were not replaced merely for the sake of changing every card.

### Regional photographic backgrounds

All four generic Unsplash regional backgrounds were replaced with Central Japan destination photography:
- Hokuriku — IOX-AROSA.
- Shinetsu — Myoko Suginohara.
- Chubu — Fujiten / Mount Fuji.
- Kanto — Naeba Ski Resort.

## Attribution and licensing

The replacements are sourced from Wikimedia Commons. Visible regional credits and `PHOTO-CREDITS.md` were updated with the file pages, authors and licence terms:
- IOX-AROSA replacement — suri, CC BY-SA 2.0.
- Fujiten replacement — ProfMoyen, CC BY 2.0.
- Tateyama replacement — タチヤマカムイ, CC BY-SA 4.0.
- GALA replacement — Roodee, CC BY 2.0.
- Naeba replacement — suri, CC BY-SA 2.0.
- Ainokura replacement — そらみみ, CC BY-SA 4.0.

Images continue to load from Wikimedia thumbnail URLs, consistent with the current project architecture. No new local binary image assets were added in this phase. The generated concept collage explored during this correction was not committed or presented as documentary photography of named resorts.

## Files changed

- `index.html` — three hero images, three feature-card images, associated image metadata/alt text, and regional credit panel.
- `styles.css` — four regional background images.
- `PHOTO-CREDITS.md` — updated author, licence and source records.
- `service-worker.js` — cache name advanced to `toyama-central-snow-guide-phase41-photo-refresh`.
- `VERSION.txt`, `README.md`, `release-manifest.json` — release documentation.

## Source checks

- Confirmed replacement source strings are present in `index.html` / `styles.css`.
- Confirmed the nine feature-card links remain in the homepage.
- Confirmed four regional background declarations remain.
- Confirmed visible regional credits and `PHOTO-CREDITS.md` include the replacement files.
- Confirmed the service-worker cache has advanced for the updated page and stylesheet.

The Naeba 960px thumbnail was opened and visually checked. The IOX, Fujiten, Tateyama, GALA and Ainokura source images were also opened during source selection. Browser-level production rendering and actual Cloudflare deployment of these latest references are not yet verified.

## Final status

**Actual image references have now changed in the repository.** This is no longer a styling-only phase. Production visual confirmation is pending after Cloudflare publishes the Phase 41 commit and the browser refreshes the updated app shell.
