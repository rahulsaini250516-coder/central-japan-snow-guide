# Central Japan Snow Guide

A bilingual (Japanese / English) ski-area discovery site for eight prefectures:
Toyama, Niigata, Nagano, Ishikawa, Fukui, Gifu, Yamanashi and Gunma.

## Deploy to Cloudflare Pages

This is a static site with no framework or package installation.

1. In Cloudflare, choose **Workers & Pages → Create application → From Git repository → Continue with GitHub**.
2. Select `rahulsaini250516-coder/central-japan-snow-guide`.
3. Framework preset: **None**.
4. Production branch: `main`.
5. Build command: `exit 0`.
6. Build output directory: `.` (the repository root, where `index.html` is located).
7. Leave the Root directory setting at its default (repository root), then choose **Save and Deploy**.

The site is served from the top-level `index.html`; no Node build step is needed.

## Current first-release features

- Japanese / English language toggle.
- Eight-prefecture resort directory with search and prefecture filters.
- Interactive Leaflet map using OpenStreetMap tiles.
- Official resort website links.
- Responsive desktop and mobile layout.
- Explicit placeholders for snow, fresh snowfall, weather and lift data.

## Data integrity

**Live snow depth, snowfall, weather, lift/slope status, webcams, road conditions and ticket prices are not yet connected.** The interface deliberately does not invent these values. Each resort's official page is linked where available. Before presenting live values, connect a verified data source, preserve the source attribution, and display its observation/update time. Resort URLs and location markers are an initial directory and should be checked before public promotion.

## Next development milestones

1. Verify and expand the resort directory and official source URLs.
2. Add a server-side data layer (Cloudflare Workers + D1) for resort observations and source metadata.
3. Add scheduled refresh jobs only for sources whose terms and access methods permit it.
4. Add official webcam, lift/slope, road-camera and road-closure links per resort/region.
5. Add ticket price information with season/date and currency clearly shown.

## Third-party services

- Leaflet: https://leafletjs.com/
- OpenStreetMap tiles: https://www.openstreetmap.org/
- Google Fonts: https://fonts.google.com/
- Unsplash hero photo: https://unsplash.com/

Review third-party terms, attribution, availability and hotlinking rules before production use.
