# YUKITERRA JAPAN — Phase 44

A responsive, static winter travel and snow intelligence platform for discovering ski and snowboard destinations across nine prefectures in Central Japan.

## Cloudflare Workers Builds / Preview configuration
- `wrangler.jsonc` declares the existing Worker name, the root static asset directory, the project compatibility date, Worker Preview URLs and the required empty `previews` block.
- `.assetsignore` excludes repository documentation, Git metadata and the nested historical archive from the uploaded static asset bundle.
- The existing Workers Builds deployment command is intentionally unchanged. No production routing, DNS, secrets or bindings were modified.

## Phase 45.1 — iPhone screenshot corrections
- Fixed mobile hero vertical composition by removing the crowded statistics row on narrow screens, resizing the action stack and compacting the carousel controls.
- Replaced unrelated/low-quality toolkit and regional images with destination-appropriate photographs and documented their Commons licenses.
- Added original topographic SVG artwork for the trail-map card, clearly labelled as illustrative.
- Changed the road-camera photograph to a snow-packed Ainokura road reference image; it is explicitly not labelled live.
- Changed trip-planning imagery to a Japanese winter rail journey, and improved the webcam/snow outlook images.
- Updated the active hero carousel photo author and license metadata.
- This patch is awaiting the latest Cloudflare preview build and iPhone review; production remains untouched.

## Phase 45.3 — iPhone screenshot refinements
- Raised the phone breakpoint to 760px to match the actual 706px iPhone screenshot viewport, preventing the hero statistic row from colliding with the CTA area.
- Rebuilt resort search controls as a clean single-column mobile form with consistent heights and no nested grey input background.
- Corrected the Toyama region image source and replaced the Nagano region tile with a distinct Hakuba Iwatake Snow Field photograph.
- Replaced four winter-experience images with distinct destination imagery for Ainokura, Naeba, Hakuba Iwatake and Tenjindaira.
- Replaced the mountain journal photograph with original YUKITERRA field-notes SVG artwork.
- Replaced concentric-ring terrain teaser artwork with an original abstract alpine atlas illustration and corrected its label to make clear it is not surveyed terrain or verified piste geometry.
- Added both original SVG artworks to the service-worker app shell and bumped its cache revision.
- Added corresponding Commons photo/license entries to `PHOTO-CREDITS.md`.
- Awaiting final Cloudflare preview build and iPhone review; production remains untouched.

## Phase 45 — Complete immersive visual rebirth
- Added an image-first editorial homepage and mobile-first layout refinements in `phase45.css`.
- Added the Phase 45 one-time reveal/fallback motion layer in `phase45.js`; reduced-motion users receive no reveal motion.
- Replaced the homepage hero with distinct Toyama, Myoko, Hakuba and Fujiten destination photographs hosted on Wikimedia Commons, with author and license details recorded in `PHOTO-CREDITS.md`.
- Rebuilt the mountain toolkit as separate image and information panels, refined the regional destination layout, snowfall summary, 3D terrain introduction, winter-experience cards and final homepage close.
- Preserved existing app logic, the 37 resort records, route links, map and trail-map engines, forecasts and Cloudflare Workers deployment configuration.
- Full resort-by-resort visual review and live browser regression testing remain open for preview review; see `PHASE45-IMPLEMENTATION-AND-AUDIT.md`.

## Phase 44 — YUKITERRA JAPAN brand migration
- Official brand: **YUKITERRA JAPAN**; tagline: **Explore Japan's Snow Country**.
- Updated active-site header/footer, homepage brand copy, route titles, SEO metadata, PWA identity and service-worker cache revision.
- Added the horizontal brand logo at `assets/yukiterra-logo.svg` and refreshed the application mark at `assets/icon.svg`.
- Existing root-level static HTML/CSS/JavaScript architecture, 37 resort records, route handling, maps, trail-map engine, forecasts, webcams, trip planners and Cloudflare publishing setup are retained.
- Historical phase notes and the nested legacy project snapshot are intentionally preserved as archive records.
- Source implementation is on branch `phase-44-yukiterra-brand-migration`. Production browser regression testing and deployment are not claimed by this source-only implementation.

## Phase 42 — Alpine Editorial experience reimagination
- Stage 1 audited the existing static application, 30 route keys, 37 resort records, English/Japanese language toggle, Leaflet maps, Open-Meteo integrations and current Cloudflare publishing setup.
- Stage 2 added the Alpine Editorial design system in `phase42.css`.
- Stage 3 re-composed the homepage as an editorial winter journey: updated cinematic hero, five destination cards across Hokuriku, Niigata, Nagano, Gunma and Yamanashi, preserved regional snow outlook, reframed mountain toolkit and a new trip-planning feature panel.
- The new homepage sections are registered only on the home route; all existing route keys and page-specific content remain.
- New homepage copy has Japanese dictionary entries in the existing language layer.
- Destination imagery reuses existing checked-in resort photographs; no new third-party image URLs were introduced in Stage 3.
- Service-worker cache: `toyama-central-snow-guide-phase42-stage3-homepage`.
- The wider Phase 42 project remains in progress: full photo audit, further page-template redesigns, broader multilingual work, accessibility/performance and production browser QA are still outstanding.

## Phase 41 — Homepage destination photography refresh
- Replaced the hero IOX-AROSA image with a different winter panorama from the same named resort.
- Replaced the hero Fujiten image with a different Mount Fuji view photographed from Fujiten Snow Resort.
- Replaced the hero Tateyama image with a separately credited Tateyama Snow Wall photograph.
- Updated the GALA Yuzawa feature card to a gondola-view photograph, the Naeba card to a different ski-area panorama, and the nearby-guide card to a snowy road scene in Ainokura.
- Replaced all four generic regional background images with Central Japan destination-matched photography.
- Updated visible photo credits and `PHOTO-CREDITS.md`; service-worker cache advanced to Phase 41.

## Phase 40 — Resort discovery and profile experience
- Refined the 37-resort directory cards with stronger photographic framing, clearer destination labels, more consistent terrain tags and responsive actions.
- Improved focus states and resort-card semantics so the card group can contain separate compare, favourite and full-profile controls.
- Individual resort profile galleries now read the same versioned browser photo cache as the directory (`cjsnow-resort-photos-v10`), keeping discovered, attributed photos consistent when opening a profile.
- Added a dedicated responsive visual layer for the directory cards and resort-profile pages, including reduced-motion and touch-device rules.
- Phase 40 CSS is included in the service-worker app shell.

## Phase 39 — Creative winter experience
- Implemented the homepage hero carousel controls: auto-advance, pause/play, previous/next, selectable slide indicators, keyboard arrows and touch swipes.
- Added visibility-aware autoplay so the carousel pauses when the tab or hero is not visible, and respects reduced-motion preferences.
- Added subtle cinematic motion refinements for the hero, destination cards and regional cards, including pointer-follow light on fine-pointer devices only.
- Kept the four existing destination-attributed hero photographs, nine unique homepage feature-card photographs, regional photo credits and labelled resort-image fallbacks.
- The new Phase 39 CSS/JS files are loaded by the existing static page and included in the service-worker app shell.
- Full browser and mobile QA must still be performed after the existing Cloudflare deployment publishes the Phase 39 release.


## Included
- Responsive homepage and mobile navigation
- Search by resort, town, prefecture or tag
- Filters for prefecture, riding level and region
- 37 resort entries in `data/resorts.json`
- Interactive activity map with activity filtering and resort list
- Resort profiles with trail-map search links and course-count context
- Mountain statistics, difficulty mix and source/review metadata where available
- Interactive OpenStreetMap / Leaflet map
- Resort detail modal with official resort website links
- Region browsing and load-more behaviour

## Run locally
Because the site loads JSON using `fetch()`, open it through a local web server rather than double-clicking `index.html`.

With Python installed:
```bash
python -m http.server 8000
```
Then open: http://localhost:8000

Or use the VS Code Live Server extension.

## Existing GitHub / Cloudflare deployment
This is the existing static HTML, CSS and JavaScript project. The site files remain in the repository root, with shared data in `data/` and artwork in `assets/`. Make changes in this repository and commit them to its already-connected deployment branch. The existing Cloudflare deployment configuration and publishing connection are retained; this phase does not create a new project, add a build system or change deployment settings.

The application has no package-build step; the published static files are served from the existing project root.

## Important data notes
- This is an independent resort discovery directory, not an official resort operator or a guaranteed live snow report. Trail-map buttons search for operator-published maps; trail lines are not fabricated. Confirm course names, layouts and seasonal operation with each resort.
- Resort descriptions and coordinates are approximate editorial directory data. Confirm location, operating status, lift operations, prices, road access and seasonal schedules with each resort before travelling.
- Some resort websites may change their URLs. Review official links before launch.
- Destination photography is sourced and attributed through the project photo-credit records. Third-party image services and map tiles require an internet connection; review each file licence and attribution before reuse outside this guide.
- OpenStreetMap map data is provided under the Open Database License; visible attribution is included.

## Main files
- `index.html` — page structure
- `styles.css` — visual design and responsive layout
- `app.js` — search, filters, resort cards, map and modal interactions
- `data/resorts.json` — editable resort directory


## Phase 2 additions
- Seven-day weather and snowfall forecast per resort using the Open-Meteo Forecast API.
- Current model conditions, wind, temperature, forecast snowfall and modelled snow-depth estimate where available.
- Resort comparison for up to three selected resorts.
- Official resort website directory for webcam and mountain-update access.
- Forecast provider attribution and explicit distinction between model forecasts and official measured resort snow reports.

### Weather data notes
The forecast is fetched from `https://api.open-meteo.com/v1/forecast` in the visitor's browser. No API key is needed for ordinary non-commercial use. See https://open-meteo.com/en/docs for variables and service terms. The snow-depth variable is a model grid estimate, not a resort's measured snow stake reading. Resort coordinates in this starter directory are approximate, and a mountain's summit conditions can differ significantly from the mapped coordinate.

### Webcam data notes
The webcam section links to official resort websites rather than embedding feeds. Camera URLs and embed permissions vary and should be individually verified before presenting a direct live stream.


## Version
Phase 2 package. This contains Phase 1 plus live forecast integration, resort comparison and official webcam/mountain-update links.


## Phase 3 additions
- Live mountain conditions source hub linking to resort/network-published reports and independent Japan snow-report directories.
- Clear data policy: no resort is labelled open/closed and no measured snow depth is invented. Current status and reported measurements must be read at the linked source, with its timestamp.
- Browser-local saved resorts (localStorage); favourites remain on the same browser/device.
- Trip planner with resort selector, typed starting point, optional browser geolocation and Google Maps driving directions.
- Nearby accommodation discovery through Google Maps search for hotels, ryokan and minshuku around the selected resort.
- Resort modal shortcuts for directions, nearby stays and saving favourites.

### Phase 3 live-data limitations and source policy
There is no single universal public API that reliably provides verified lift operations, measured snow depth and webcam streams for all resorts in this directory. Operator data formats and usage permissions vary. This version therefore links to known published sources rather than scraping pages or presenting unverified values as live. Examples include Hakuba Valley's official weather/lift status page, SNOLIO's Japan live-status directory, SnowJapan's daily reports and Japan Ski Map's resort/camera directory. These services are third-party sources and may change.
- Hakuba Valley official status: https://www.hakubavalley.com/en/weather_en/
- SNOLIO: https://snolio.ski/en/conditions/
- SnowJapan daily reports: https://www.snowjapan.com/daily
- Japan Ski Map: https://japanskimap.com/
- JMA weather/disaster information: https://www.jma.go.jp/bosai/
- JARTIC road traffic information: https://www.jartic.or.jp/

### Privacy and route planning
Browser geolocation is requested only after the visitor presses the location button. Coordinates are used to create a Google Maps directions URL; the site does not save the visitor's coordinates. Favourites are saved locally in the browser using localStorage and are not synced across devices.


## Version
Phase 3 introduced the live-condition source hub, trip planning, accommodation discovery and browser-local favourites. These features remain included in Phase 4.


## Phase 4 additions
- Progressive Web App manifest and install prompt for supported browsers.
- Service worker caches the static app shell and resort directory for offline access after the first successful visit.
- Online/offline connection indicator.
- Winter trip preparation checklist with progress saved in the current browser.
- Export and import of saved resort shortlists as JSON.
- App icon and updated project documentation.

### Offline behaviour
The resort directory, page layout, saved favourites and checklist can remain available after the app shell has been cached. Weather forecasts, external resort reports, Google Maps directions, accommodation searches, remote photography, Leaflet map scripts/tiles and third-party links require an internet connection. The first visit must be online to cache the app shell. PWA installation and service workers require HTTPS (or localhost for development).

### Shortlist portability
Use **Export shortlist** in the Saved Mountains section to download a JSON file. On another device/browser, open the guide and use **Import shortlist** to restore recognised resort IDs. The file contains resort IDs and export metadata, not personal location information.

### Privacy
The checklist and favourites are stored in browser localStorage on the current device. No account or website backend is used. Geolocation remains opt-in and is used only to construct the Google Maps route URL.

## Version
Phase 4 package. Includes all Phase 1–3 features plus PWA/offline shell, install prompt, connection status, trip checklist and portable saved-resort shortlist.


## Resort photography upgrade
- Resort cards, resort detail dialogs and the resort photo gallery discover resort-specific photographs through the Wikimedia Commons API.
- Images are shown only when the file title/description matches the resort's configured match terms and the licence is CC0, public domain, CC BY or CC BY-SA.
- Photo discovery prioritises resort relevance and higher-resolution images; available creator and licence metadata remains visible in the photo credit.
- Photos load progressively with three concurrent requests and are cached in browser localStorage.
- When no clearly matched photo is found, the guide does not substitute unrelated stock imagery. It links to a resort-specific Commons photo search and the official resort gallery.
- Gallery images are still photographs, not live webcam streams. The official resort website remains the source for live cameras.
- First-time photo discovery requires an internet connection. External Commons images are not guaranteed to be available offline.


## Phase 5 — Winter activities and mountain statistics

Phase 5 adds an activity discovery section and activity-based resort filtering. Resort guides now include a mountain-statistics panel (summit/base elevation, vertical drop, longest run, course count, lift count and steepest gradient) and a winter-activities panel. Resort comparison includes these fields.

**Data quality:** Statistics are populated only where a cited source was available in this build. Missing figures are displayed as “Not verified” rather than estimated. Extra activities beyond downhill skiing and snowboarding are listed only for resorts present in the Japan National Tourism Organization's Hokuriku-Shinetsu resort directory. Activity schedules can change by season; visitors should confirm current operation with the resort. The JNTO directory is not a guarantee of current-season availability.

Sources used for the initial verified records:
- Japan National Tourism Organization, Hokuriku-Shinetsu ski resort directory: https://www.japan.travel/en/sports/snow/hokuriku-shinetsu/ski-resorts/
- SnowJapan, Tateyama Sanroku: https://www.snowjapan.com/ski-areas-in-japan/toyama-prefecture/toyama-city/tateyama-sanroku
- SnowJapan, JAM Fukui Katsuyama: https://www.snowjapan.com/ski-areas-in-japan/fukui-prefecture/katsuyama-city/jam-fukui-katsuyama-mountain-resort
- Japan-Ski.com, Toyama resort overview: https://japan-ski.com/regions/toyama

The Phase 5 data is a starting dataset, not a complete survey of all 37 destinations. Continue adding source-verified statistics and activity listings as resort-specific information is checked.


## Phase 6 — researched resort profiles

Phase 6 expands the 37-resort dataset with sourced mountain statistics, course-difficulty percentages where found, known highlights, source labels, reference seasons and a database review date. Resort detail panels now show mountain statistics, winter activities, course-difficulty mix, verified highlights, source links and data-completeness notes. Resort comparison includes the expanded statistics and source link.

### Data quality rules
- A missing number is shown as “Not verified”; it is not inferred.
- Values from third-party directories are labelled by source, not presented as official resort claims.
- Course counts and lift counts can differ by source and by whether linked areas are counted together.
- Seasonal facilities, lifts, prices and operating dates must be reconfirmed with each resort.
- Facility highlights are only shown when the current dataset has a specific supporting tag; an empty list does not mean the facility is absent.
- The database review date is 2026-12-16; this is the date of this dataset pass, not a claim that every operator confirmed each field on that date.

### Main references used
- Toyama Prefecture ski-area guide: https://www.pref.toyama.jp/shared/site_sportslink/documents/ski.pdf
- Japan-Ski.com regional data: https://japan-ski.com/ja/regions/toyama ; https://japan-ski.com/ja/regions/niigata ; https://japan-ski.com/ja/regions/nagano ; https://japan-ski.com/ja/regions/gifu
- Japan-Ski.com Ishikawa/Fukui map: https://japan-ski.com/ja/map
- Lotte Arai official slope map: https://app.lottehotel.com/arai-resort/ja/snow/slopes-map
- Hakuba Valley resort comparison: https://www.hakubaland.com/ja/guides/hakuba-ski-resorts-guide/
- Takasu Mountains official comparison: https://www.takasumountains.com/about/?stt_lang=en
- Ryuoo Ski Park official course guide: https://www.ryuoo.com/winter/gelande/
- Ishiuchi Maruyama official course guide: https://ishiuchi.or.jp/winter/ski/lift-course/
- Nippon Ski Development resort profiles: https://www.nippon-ski.jp/manage-winter/
- Hunter Mountain course map data: https://yukiyama-web.com/skiarea/93/maps
- Gunma resort directory: https://tabikko.com/snow/gunma.html
- Niigata resort directory: https://roadplan.net/skis_area/joetsu_ishiuchi_naeba/


## Phase 7
- Added an interactive activity map with activity filtering, map pins and a clickable destination list.
- Added resort-level trail-map discovery links and course-count context in each resort profile. Trail geometry is intentionally not drawn unless it is verified from an operator-published map.
- Updated the service-worker cache version for the Phase 7 release.


## Phase 8 — Live Snow & Weather Dashboard

Phase 8 expands the existing Open-Meteo forecast panel without removing Phase 1–7 features. It adds: current apparent temperature, wind direction/speed, gusts, humidity and precipitation; modelled snow-depth estimate at the forecast grid point; 24/48/72-hour snowfall totals; a scrollable 24-hour hourly outlook; and seven-day daily snowfall, precipitation probability, wind and gust forecasts.

Weather is retrieved from the Open-Meteo Forecast API at the resort coordinates in `data/resorts.json`, using the Asia/Tokyo timezone. Snowfall and snow depth are model outputs, not official resort measurements or summit observations. The forecast grid elevation is shown to help users understand the location represented. Always confirm operating status and mountain safety with the resort operator.


## Phase 9 — Lift & slope operating information

- Adds a resort-by-resort lift and trail operating-information directory for all 37 listed destinations.
- Search by resort/area and filter by prefecture.
- Each destination links to its operator's official website; resort detail pages include a direct official-information link.
- Includes independent Japan-wide status directories as supplementary sources.
- Does not fabricate open/closed states: where a verified operator feed is not available in the guide, users are directed to check the operator's latest daily report.
- Updates the service-worker cache version to ensure the new interface is installed.

**Status-data limitation:** Most resorts do not expose a common public lift/course status API. This release provides official operator destinations and transparent verification guidance rather than presenting unverified conditions as live data.


## Phase 10 additions — trail maps and detailed mountain profiles
- Searchable trail-map library covering all 37 resort entries, filterable by prefecture.
- Mountain profile cards surface sourced course count, lift count, vertical drop and longest run where the existing dataset contains values. Missing values are explicitly omitted rather than estimated.
- Direct published map links added where identified: Hakuba Goryu/Hakuba47's 2026 combined trail-map PDF, Shiga Kogen's official resort information page and Marunuma Kogen's official course map.
- Other resorts retain their official operator website and a resort-specific map search rather than a fabricated direct map URL.
- Resort modal map action now uses a direct published map when available; otherwise it opens a targeted official-map search.
- All Phase 1–9 functions remain included, including weather forecasts, resort comparisons, activities, maps, saved resorts, trip planner, lift/slope directory and offline app shell.

### Phase 10 map-source notes
- Hakuba Goryu & Hakuba47 official 2026 trail map: https://www.hakubagoryu.jp/wp/wp-content/uploads/2026/10/2de59d0c48dc7993a922021766874672.pdf
- Shiga Kogen official mountain information: https://www.shigakogen.gr.jp/english/topics/shigakogen-ski-infomation.html
- Marunuma Kogen official course map: https://www.marunuma.jp/winter/map/map.php
- Trail maps and course layouts are seasonal. Always check the operator's latest map and daily closure notices before riding.

## Version
Phase 10 adds a searchable trail-map library and expands resort profile access while preserving the previous project features.


## Phase 11 — Journey planner
The trip planner now supports driving, public transport, walking and cycling route hand-off to Google Maps. It adds nearby searches for onsen, restaurants, parking and fuel, plus a copyable trip summary. Google Maps supplies route calculations and live navigation; this guide does not claim independently verified journey times, fares, shuttle timetables, parking availability or accommodation availability. Confirm these details with operators before travel.

## Phase 12 — Resort comparison and recommendations
- Compare up to four resorts side by side, including location, riding levels, tags, mountain statistics, course difficulty, activities, highlights and available source links.
- New recommendation finder filters by riding level, trip style and region, then ranks matching resorts using only fields recorded in the local resort directory.
- Recommendation explanations show the recorded features that contributed to each match. Missing data is not treated as a negative, and the match score is not a review rating or snow-condition prediction.
- Recommended resorts can be added directly to the comparison or opened as full resort profiles.
- All Phase 1–11 functionality remains in the project, including the weather dashboard, lift/slope directory, trail-map library, trip planner, maps, saved resorts and offline app shell.

### Recommendation limitations
Recommendations are transparent directory-data matches, not personalized machine-learning predictions. Always confirm current snow, lift operations, ticket prices, access and facilities with the resort before travelling.

## Version
Phase 12 adds four-resort comparison and preference-based resort matching while preserving the existing website features.


## Phase 16 — Hybrid animated trail-map pilot
- Adds a terrain-style interactive map preview to the Trail Maps page for Hakuba Happo-One, GALA Yuzawa, Naeba, Nozawa Onsen and Tateyama Sanroku.
- Includes schematic beginner/intermediate/advanced piste-style overlays and animated gondola/chairlift markers, with resort selector and pause/play control.
- The first release is explicitly a visual/interaction prototype. Its generated route geometry is schematic and must not be used for navigation or represented as actual lift/trail alignments.
- The map uses OpenTopoMap tiles with OpenStreetMap data attribution. Tile availability requires an internet connection.
- Existing Phase 15.2 features and ZIP → GitHub → Cloudflare deployment workflow are retained.


## Phase 17 — 3D miniature resort cards

Each of the 37 resort cards uses its own locally stored, compressed WebP miniature winter-resort illustration in `assets/resort-mini/`. Card artwork is lazy-loaded; only lightweight CSS snow and gondola overlays animate. The illustrations are decorative, not verified resort maps. The large interactive maps remain unchanged.


## Phase 17.2 — Unique resort-card lift directions

Each resort card now derives its own cable angle, height, span, animation direction, cabin spacing, and optional secondary chairlift from its resort ID. This makes card layouts distinct and deterministic. The lift overlays are decorative, not verified real-world routes. The original Phase 17 3D WebP artwork and large interactive maps are preserved.


## Phase 17.3 — Premium Alpine 3D
- Replaced the 37 resort-card miniature illustrations with a consistent premium alpine 3D artwork set.
- Improved card presentation with deeper image treatment, refined labels, and a taller preview.
- Replaced emoji gondola/chair symbols with lightweight inline SVG cabin artwork.
- Preserved Phase 17.2's unique decorative lift angles, directions, travel timing, maps, and existing site features.
- Resort miniatures are illustrative artwork, not surveyed terrain or actual lift alignments.


## Phase 17.4 — Live Weather Motion
- Added condition-driven weather motion to the current conditions icon and each daily forecast card.
- Snow, rain, clouds, sun, fog and storm conditions use separate lightweight CSS animations.
- Animation follows the Open-Meteo weather codes already used by the forecast; it does not invent weather observations.
- Honors the operating system's reduced-motion accessibility preference.
- Preserves the Phase 17.3 Premium Alpine 3D artwork and all existing website features.


## Phase 17.4.1 — Weather Animation Refinement
- Refined cloudy conditions with crisp, restrained drifting cloud layers.
- Reduced rain streak opacity, thickness and visual prominence.
- Added separate small, medium and larger snow particles with layered fall speeds.
- Kept the seven-day forecast layout, weather data, resort artwork and existing interactions unchanged.


## Phase 17.5–18.0 — Integrated mountain intelligence release

This release preserves the existing Phase 17.4.1 visual system, resort illustrations, weather motion, 37-resort directory, maps, saved resorts and offline shell. It adds the following roadmap work in one integrated package:

- **17.5 — Data confidence dashboard:** per-resort official-link, statistics, review-date and source-count signals. It exposes the directory's current evidence coverage; it does not certify the underlying figures.
- **17.6 — Lift and slope status hub:** searchable resort-by-resort operator links and national status-source shortcuts. No open/closed status is fabricated; direct live integrations require operator feeds and permission.
- **17.7 — Advanced mountain weather:** retains current/hourly/7-day Open-Meteo forecasts and adds hourly freezing-level height where the model provides it. Snow depth and snowfall remain model estimates, not resort measurements.
- **17.8 — Trail-map library:** searchable 37-resort profiles, official-map links where supplied, and the existing five illustrative pilot maps. Pilot route lines remain explicitly schematic and are not for navigation.
- **17.9 — Webcam centre:** searchable and prefecture-filterable resort camera directory. Photos are labelled as photos, never as live streams; camera availability is checked at the operator page.
- **18.0 — Smart snow-trip planner:** date, riding-level and trip-style matching to directory profiles, with profile-confidence signals, destination selection, Google Maps route modes, nearby stays and trip-detail export. Matching is not a live snow-condition guarantee.

### Release limitations and data integrity

This is a static front-end site. It does not have a backend capable of polling and validating every resort's lift system, webcam stream, measured snow stake or road closure feed. Where official feeds are unavailable or cannot be used reliably, the interface links to the operator or established source instead of presenting guessed values. The weather API is modelled for the resort's mapped coordinates and can differ from summit and slope conditions.

## Version

**Phase 18.0 — Integrated roadmap release (built from Phase 17.4.1).**


## Phase 18.0.2 — Webcam navigation and directory correction

- Added a visible Webcams item to the main navigation, routing to `?page=webcams`.
- Replaced resort-photo-as-webcam presentation with explicit external camera-link cards.
- Added searchable and prefecture-filterable camera listings across the existing nine-prefecture resort directory.
- Camera destinations are attributed to the SnowJapan webcam directory (directory check date shown there: 12 December 2026).
- Camera links open the original operator or YouTube page in a new tab. This site does not host streams or guarantee continuous availability.
- Resorts without a matching SnowJapan camera listing are clearly marked and link to their official resort website instead.


## Phase 18.0.2 — Webcam navigation and directory correction

- Added a visible Webcams item to the main navigation, routing to `?page=webcams`.
- Replaced resort-photo-as-webcam presentation with explicit external camera-link cards.
- Added searchable and prefecture-filterable camera listings across the existing nine-prefecture resort directory.
- Camera destinations are attributed to the SnowJapan webcam directory (directory check date shown there: 12 December 2026).
- Camera links open the original operator or YouTube page in a new tab. This site does not host streams or guarantee continuous availability.
- Resorts without a matching SnowJapan camera listing are clearly marked and link to their official resort website instead.


## Phase 18.0.3 — Live webcam preview integration
- Replaced generic webcam banners with current YouTube live thumbnails and direct still-image previews published by camera operators.
- YouTube previews can be opened inline by the visitor after a click using the YouTube privacy-enhanced embed host.
- Still-image feeds refresh periodically with cache-busting query parameters; refresh interval is defined per camera when known.
- Added individual GALA Yuzawa, Ishiuchi Maruyama, Naeba, Kagura and Myoko Suginohara camera records from published camera directories and operator pages.
- Added alternative SNOLIO or Shiga Kogen camera-viewer links for selected page-only feeds; no third-party viewer is copied or embedded.
- Sources remain external. The site does not download, store or redistribute webcam footage. If a camera provider blocks image preview, the page presents a provider-viewer message and source links rather than substituting an ordinary resort photo.
- Updated service-worker cache key. The rest of the Phase 18.0.2 site and the 37-resort database are retained.

### Webcam preview notes
- YouTube preview thumbnails are requested from `i.ytimg.com` using the live-thumbnail endpoint. If a stream does not publish a live thumbnail, the image is hidden and visitors can open the provider link.
- Still images are hotlinked from operator-published or operator-page-exposed camera image endpoints and are refreshed in the browser. These image URLs may change or block third-party display.
- Live camera images and video belong to their respective operators and platforms. Attribution is shown in the interface; confirm each provider's current embed terms before any commercial redistribution.


## Phase 18.1 — Mountain Intelligence Suite

This release expands the current Phase 18.0.3 webcam-preview base with six coordinated workstreams:

1. **Trustworthy mountain conditions:** status cards distinguish operator pages that show daily information from resorts for which this guide only has a general official link. The site does not claim to monitor operator status pages or fabricate open/closed states.
2. **Professional trail-map centre:** adds official resort map/course-guide pages where identified, marks direct official map links separately from schematic map-interface previews, and keeps route geometry disclaimers.
3. **Date-aware snow trip planner:** matches riding level and trip style, applies a ticket-budget filter where a published price exists, and fetches a daily Open-Meteo forecast for the selected date when that date falls within the seven-day forecast window. Forecast values are model estimates, not snow-stake observations or operating-status reports.
4. **Road cameras:** adds official portal links for all nine covered prefectures. The links open the road authority's camera/map interface; no camera image is copied or re-hosted.
5. **Ticket and rental costs:** adds 2026–27 operator-published rates for selected resorts and clearly marks other prices as not yet captured. The calculator estimates a party total from selected one-day rates; it does not infer unknown prices or include unlisted fees.
6. **Design, mobile and performance:** adds responsive road/cost layouts, a more compact responsive navigation, accessible control sizing on mobile, lazy map initialisation and viewport-triggered resort photo discovery.

### Pricing data sources reviewed 16 December 2026
- GALA Yuzawa lift prices: https://gala.co.jp/winter/hours-pricing/
- GALA Yuzawa rental rates: https://gala.co.jp/winter/rental/
- Hakuba Goryu / Hakuba47 lift prices: https://www.hakubagoryu.jp/en/ski-en/pricing/lift-tickets/ and https://hakuba47.co.jp/en/lift-tickets/
- Hakuba Goryu rental rates: https://www.hakubagoryu.jp/en/ski-en/rental/goryu-rentals/price-list/
- Ishiuchi Maruyama prices: https://ishiuchi.or.jp/en/price/
- Nozawa Onsen prices: https://en.nozawaski.com/the-mountain/lift-ticket/ticket-prices/
- Marunuma Kogen prices: https://www.marunuma.jp/winter/ticket/
- Myoko Suginohara prices: https://www.princehotels.co.jp/ski/myoko/winter/lift/
- Ryuoo Ski Park prices: https://ryuoo.com/winter/price_w/

### Road-camera source notes
Road camera links are official or government-maintained source portals. The national MLIT portal and winter-road directory provide regional discovery links; individual camera images, update intervals, availability and usage rules remain controlled by each authority.
- MLIT national road cameras: https://www.mlit.go.jp/road/bosai/LIVEcamera.html
- MLIT winter-road information: https://www.mlit.go.jp/road/fuyumichi/fuyumichi.html
- MLIT Hokuriku road links: https://www.mlit.go.jp/road/user/oyakudachi/hkr.html
- Nagano Road Information Plaza: https://www.pref.nagano.lg.jp/michikanri/infra/doro/joho/hiroba/index.html
- Gunma road camera directory: https://www.kendobousai-gunma.jp/photo/
- Yamanashi Kofu road camera map: https://www.ktr.mlit.go.jp/koufu/michi_camera/index.htm
- Tochigi road management: https://www.kendo.pref.tochigi.lg.jp/roadinfo/

### Accuracy and scope limitations
- No live lift API is introduced in this package. “Operator update page” means the official page is linked, not that this guide polls or verifies its status.
- Trail-map links point to operator-published map/course pages where identified. Decorative 3D miniatures and five schematic pilot maps are still not for navigation.
- Daily Open-Meteo forecast matching is performed only for dates visible in the returned seven-day daily forecast. Beyond that window, ranking falls back to preferences and recorded profile coverage.
- Only resort prices included in `data/resort-pricing.json` can be compared numerically. Other resort prices are explicitly marked as not verified. Rental, deposit, transport, meals, parking and accommodation costs are not included unless a specific current source field is shown.
- Road-camera portals link externally. The guide does not mirror or redistribute camera frames.


## Phase 18.2-snow-intelligence

Snow intelligence: regional multi-resort model snowfall comparison, prefecture summaries, resort-level ranking, forecast cache, and explicit model-vs-observation labels.


## Phase 18.3-resort-surroundings

Resort surroundings guide: map searches for accommodation, onsen, restaurants, rental shops, stations, parking, convenience stores and fuel near each resort. It links to provider search results rather than inventing a local business directory.


## Phase 18.4-multi-day-trip-planner

Multi-day trip planner: selected resort and date, party composition, published ticket/rental price lookup, editable fuel/toll/parking/lodging/meal assumptions, transparent incomplete-total warnings, itinerary outline and Google Maps route hand-off. No route distances, booking rates or unavailable prices are fabricated.


## Phase 18.5-personal-mountain-log

Personal mountain observations: save the visitor's own crowd/snow/queue notes in browser-local storage and export them as JSON. This is intentionally private to the device, not a public community report feed; shared reports require a secure server, abuse controls and moderation.


## Phase 19.0 — Central Japan Snow Guide professional platform

This cumulative release includes Phases 18.2 through 19.0 on top of the Phase 18.1 Mountain Intelligence Suite.

- **18.2 Snow Intelligence:** regional multi-resort snowfall outlook, sorted by 24-hour, 48-hour or seven-day model snowfall, with prefecture summaries and explicit model-data labels. Uses the Open-Meteo multi-coordinate forecast endpoint; see https://open-meteo.com/en/docs.
- **18.3 Resort surroundings:** resort-specific Google Maps search links for onsen, lodging, restaurants, rentals, stations, parking, convenience stores and fuel. Results are supplied by the map provider, not represented as a curated verified directory.
- **18.4 Multi-day trip planner:** party-size, trip-duration, operator-published ticket/rental rate lookup, editable fuel/toll/parking/lodging/meal estimates, itinerary outline and Google Maps route hand-off. A missing price is never guessed.
- **18.5 Personal mountain log:** private browser-local crowd/snow/queue observations with JSON export. These are not public community reports. Public sharing requires a backend, user safeguards and moderation.
- **19.0 Professional finish:** compact responsive navigation, skip-to-content link, visible keyboard focus, reduced-motion support, improved metadata and updated PWA cache.

### Important data limitations
- Snowfall rankings use weather-model output at mapped resort coordinates; they do not represent measured resort snow depth, snow quality, avalanche conditions, lift status or road safety.
- Past-period snowfall values are modelled historical weather, not a verified mountain observation.
- Nearby place searches open Google Maps and may return incomplete, stale or closed businesses. Check opening hours and access.
- Trip cost estimates include only captured operator rates and visitor-entered cost assumptions. They are not booking quotes and do not guarantee route distance or cost.
- Personal mountain notes remain in localStorage on the current device and are not transmitted.
- All pre-existing webcam, resort, trail-map, forecast, comparison, favourite and offline features are retained.


## Phase 19.0-professional-platform

Final cumulative release: all six user-requested priorities with snowfall intelligence, resort surroundings search, multi-day trip cost planner, private mountain journal, and responsive/accessibility polish.

## Phase 22 — Individual Resort Profiles

- Adds dedicated, shareable `?page=resort&id=<resort-id>` profile pages for all 37 directory resorts.
- Profiles use credited cached resort photographs where available and the local illustrative resort artwork as a clearly labelled fallback.
- Includes available sourced mountain statistics, riding levels, winter activities, resort highlights, trail-map links, webcam sources, map directions and trip-planning shortcuts.
- Displays a resort-specific three-day Open-Meteo forecast at the resort's mapped coordinates.
- Missing data remains explicitly unverified; schematic trail artwork is not presented as navigational geometry.
- Profile links are available from resort cards and existing detail dialogs. Favourites are stored in the visitor's browser.

## Phase 23 — Seasonal Accuracy & Snow Intelligence

- Adds a separate 2026–27 seasonal data record for every resort in the directory.
- Shows 35 published opening schedules, planned closing dates where recorded, dated postponement/partial/suspension notices, and per-record schedule/status source links.
- Planned dates are not proof that a resort is operating. Opening schedules are subject to snow, staged terrain opening, operator changes and daily closures.
- Adds 2026–27 ticket-counter comparison references where captured. Each benchmark records adult/child/senior/half-day amounts, season, source and last-check date. Two entries remain explicitly marked as 2025–26 references; missing prices are not inferred.
- The ticket-counter benchmark is kept separate from product-specific online offers, multi-area passes, weekday/holiday products and other rates in `data/resort-pricing.json`.
- Snow Intelligence now compares previous 24 hours and rolling next 24/48/72 hours and 7 days of modelled snowfall, modelled snow depth, minimum forecast temperature, peak wind gusts, freezing-level height and precipitation probability.
- Adds a separate Open-Meteo Ensemble Mean API request for snowfall and snow-depth spread. The spread is model disagreement, not a confidence percentage or safety assessment. Display bands are illustrative ratios of spread to mean snowfall.
- Snowfall and snow-depth figures remain model outputs at mapped resort coordinates, not measured on-slope observations. Use resort reports and official warnings for operating status and safety.
- Updates the service-worker cache and release manifest to 23.0.

### Phase 23 reference sources

- 2026–27 planned opening and closing schedule: https://japan-ski.com/opening-dates
- Opening-date index sourced from resort announcements: https://letsoto.com/en/guide/opening-dates
- Ticket-counter comparison (adult/child/senior/half-day; tax included; season and last-check date shown per row): https://japan-ski.com/lift-ticket-prices
- Open-Meteo Ensemble Mean API: https://open-meteo.com/en/docs/ensemble-mean-api
- Resort-level postponement and operational snapshots link to the official operator or dated source on each seasonal card.

### Phase 23 data boundaries

- “Scheduled” means a date was published; it is not confirmation that the resort is open or that all lifts/courses are operating.
- Dated status snapshots can become stale. Check the operator again on the planned travel date.
- A prior-season price is not a 2026–27 quote. A missing price means “not captured in this comparison”, not free or unavailable.
- The ensemble spread describes model-output variation. It is not a calibrated probability of snowfall, a guarantee, or a mountain-safety indicator.


## Phase 24 — Smart Ski Trip Planner

- Adds a dedicated `?page=smart-trip-planner` view for choosing a planned ski date and matching a resort to riding level, trip style, prefecture, adult ticket budget and trip priority.
- Uses the Phase 23 2026–27 seasonal and ticket-counter records. A missing current-season rate is shown as not listed, never as free or as a guessed estimate.
- Requests a date-specific Open-Meteo daily forecast for all 37 mapped resort coordinates when the selected date is inside the next seven days. Forecast snowfall, maximum gust, precipitation probability and maximum temperature appear separately from operator reports.
- Supports side-by-side comparison of up to five resorts and provides Google Maps driving links from an optional starting point.
- Match scores are explainable preference matches, not ratings or safety scores. Postponement and suspension notices reduce a match; planned opening dates are not represented as proof of operation.
- Does not invent driving times or distances; Google Maps supplies route guidance when opened.
- Adds Phase 24 CSS/JavaScript to the service-worker app shell and advances the release manifest and version marker to 24.0.


## Phase 25 — Live Resort Conditions Monitor

- Adds a dedicated `?page=live-resort-conditions` board for all 37 resorts.
- Refreshes Open-Meteo current model conditions at the mapped resort coordinates, including temperature, wind/gust, previous-24-hour modelled snowfall and modelled snow depth.
- Shows the Phase 23 operator-status record beside the weather, including state, publisher/source type, status-as-of date and age of the snapshot.
- Filters by resort/area, prefecture, attention notice and dated/undated status record.
- Links to the operator status source, official website, recorded webcam source and individual resort profile when available.
- Does not scrape resort sites or imply that a general homepage is a verified live lift feed. Dated source snapshots can be stale; confirm on the travel date.
- Updates Phase 25 service-worker assets, README, release manifest and version marker.


## Phase 26 — Winter Road & Travel Planner

- Adds a dedicated `?page=winter-road-planner` view for an origin, origin prefecture, destination resort and travel mode.
- Builds a Google Maps route link for driving or public transport; route time and distance are left to the mapping service.
- Shows official prefectural road and winter-camera portals associated with the selected origin and destination prefectures using `data/road-cameras.json`.
- Adds an optional return-trip cost estimate for fuel, tolls and parking. The visitor must enter the route distance and cost assumptions; the guide does not invent them.
- Adds a browser-local winter driving preparation checklist.
- Includes JARTIC, MLIT and JMA official information links. Camera links are not a road-closure feed and cannot confirm the whole route is safe.
- Updates Phase 26 service-worker assets, release manifest, README and version marker.


## Phase 27 — Browser Snow Alerts

- Adds a dedicated `?page=snow-alerts` view where visitors can watch up to ten resorts.
- Each watch stores its own next-24/48-hour snowfall threshold and next-24-hour peak wind-gust threshold.
- Fetches hourly Open-Meteo snowfall and wind-gust forecasts for the selected resort coordinates and displays threshold triggers in the page.
- Browser notifications are optional and requested only after the visitor presses the permission button. Repeated alerts are deduplicated by resort, alert type and Japan date.
- The page refreshes every 30 minutes only while it remains open and visible. It does not send background push notifications while the browser or page is closed.
- Watchlist and notification deduplication state are stored in local browser storage; no account or server-side watchlist is created.
- Forecast thresholds are planning prompts, not resort measurements, operation status or safety warnings.
- Updates Phase 27 assets, service-worker cache, README, release manifest and version marker.


## Phase 28 — Mobile Optimisation & Quality Assurance

- Adds a dedicated `?page=mobile-quality-audit` view with a current-viewport browser audit.
- Checks horizontal overflow, viewport meta, duplicate IDs, missing image alt attributes, completed image load failures, detectable form/control labels, unnamed links, interactive targets smaller than 40 px, internal page routes and the main heading count.
- Adds a manual QA checklist for real phones, the Phase 24–27 tools, offline behaviour, keyboard navigation, reduced motion and text zoom. Progress is saved in local browser storage.
- Refines mobile navigation submenu layout, touch-target sizing, input font size, narrow 380 px layouts, horizontally scrolling comparison tables, map dialog sizing and reduced-motion behaviour.
- Adds Phase 28 CSS/JS to the service-worker app shell and advances the release manifest and version marker to 28.0.
- The QA panel measures the browser currently running it; physical device/browser testing and validation of third-party API, map, webcam and operator pages remain necessary.


## Phase 29.0 — Lift Operations & Official Snow Reports

- Added `?page=live-operations` with a source-attributed operations dashboard for all 37 directory resorts.
- Captured dated Hakuba Valley public lift-state and operator-reported snow-depth snapshots for Hakuba Goryu, Hakuba47, Happo-One and Tsugaike; each record displays its own source time and lift list.
- Other resorts remain explicitly `Unknown` until a dated report can be verified; official source links are provided instead of guessed states.
- The dashboard is a static point-in-time record, not continuous polling. Visitors must open the linked operator page before travel.


## Phase 30.0 — Historical Snowfall & Snow-Depth Charts

- Added `?page=snow-history` for 7-, 30- and 90-day historical snow review at any directory resort.
- Uses Open-Meteo archive reanalysis `snowfall` and `snow_depth` variables; daily snowfall is summed and daily depth uses the last hourly value for each Japan Standard Time date.
- Added a combined chart, 14-day table and CSV export. These are reanalysis estimates, not resort snow-stake observations.


## Phase 31.0 — Crowd & Queue Observation Log

- Added `?page=crowd-reports` for saving crowd-level and lift-queue observations for any directory resort.
- Records are stored locally in the visitor's browser. JSON export/import supports manual sharing between visitors without adding a server or account system.
- Imported reports are labelled as imported and remain unverified. No live or representative crowd data is claimed.


## Phase 32.0 — Multi-day Ski Itinerary Builder

- Added `?page=itinerary-builder` to generate a 1–14-day ski plan across the 37 directory resorts.
- Each day supports a resort, overnight location and notes; driving directions open Google Maps without inventing duration or distance.
- Known 2026–27 ticket-counter benchmarks are subtotalled for adults, children and seniors. Missing price components remain unknown.
- Plans can be stored locally, loaded, exported as JSON or printed.


## Phase 33.0 — Transparent Resort Fit Rankings

- Added `?page=resort-rankings` to rank resorts by riding level, terrain, current-season adult ticket budget and selected trip-style tags.
- Priority profiles alter the disclosed weights (balanced, budget, terrain, beginner suitability or experience match).
- Missing scoring dimensions are excluded and reduce the displayed coverage percentage; missing prices are not scored as free.
- Scores are preference-fit suggestions, not overall resort-quality or safety rankings.
- Updated the Phase 28 route audit to recognise the Phase 29–33 pages.


## Phase 34.0 — Toyama Central Snow Guide: Visual & Experience Polish

- Refreshes the existing website rather than replacing the project: the same static HTML/CSS/JavaScript architecture, page routes, 37-resort directory, seasonal data, Open-Meteo feeds, Leaflet maps, browser-local tools and existing configured Cloudflare deployment remains in place.
- Updates public-facing site and PWA branding to **Toyama Central Snow Guide**.
- Adds phase34.css as the final visual layer. It refines typography, palette, navigation, buttons, cards, condition panels, map/popup presentation, resort profile layouts, dashboards, footer, mobile grids and form controls.
- Replaces the homepage slideshow with four destination-matched, credited Wikimedia Commons images: IOX-AROSA, Myoko Suginohara, Fujiten/Mount Fuji and the Tateyama Kurobe seasonal Snow Wall. The Snow Wall is explicitly labelled as a spring attraction.
- Adds attributed destination photos for GALA Yuzawa, Akakura Onsen, Kawaba, Naeba, Tanigawadake and Unazuki Snow Park. The Unazuki image is identified as an archived March 2008 photograph.
- Fixes resort photo discovery so local illustrative fallback cards are eligible for the existing viewport-triggered Wikimedia Commons search. Curated destination-specific images remain available as fallbacks; remaining illustrations keep their illustrative label.
- Adds source timestamp and snapshot labels to resort cards only for resorts with Phase 29 dated operator reports. Other resorts do not receive invented open/closed or snow-depth information.
- Adds a prefecture selector to the existing Leaflet map. It filters existing resort markers without changing map provider, coordinates, or route behavior.
- Adds restrained scroll-reveal transitions, optional skeleton shimmer and low-key snow detail, all disabled or neutralised when the visitor requests reduced motion.
- Keeps external image author/source/licence attribution in the page UI and in PHOTO-CREDITS.md / data/phase34-photo-credits.json.
- Bumps the service-worker cache and adds Phase 34 assets. External Commons thumbnails are not precached in the offline app shell; they require a network connection.

### Phase 34 image sources and licensing

See PHOTO-CREDITS.md and data/phase34-photo-credits.json for image-level source pages, contributors and licences. Images are linked from Wikimedia Commons and may be displayed via the Commons thumbnail CDN; no binary image assets are copied into this repository.

### Phase 34 verification scope

Static repository checks cover route registration, navigation links, asset references, service-worker entries, release metadata and JavaScript syntax. This task environment does not provide a live browser session for visual inspection at desktop/mobile breakpoints, actual image-load verification, third-party map interaction, or browser-console testing. Those live checks remain required after the updated GitHub main branch deploys through the existing Cloudflare configuration.

## Phase 36.0 — Premium Homepage Feature Cards

- Rebuilds the existing nine-card homepage discovery section in place; all existing destinations and query routes are preserved.
- Adds nine distinct photo sources with image-level attribution and matching repository-local illustrative fallbacks.
- Adds the Phase 36 responsive card layer, image crop consistency, keyboard focus, hover feedback and reduced-motion behavior.
- Adds Phase 36 CSS and JavaScript to the page and the versioned offline cache shell.

## Phase 36.1 — QA checkpoint (17 December 2026)

- Source-level QA passed: nine cards, nine unique photo URLs, nine existing routes, nine valid local fallback assets, CSS / JavaScript loading references, responsive grid rules, reduced-motion and focus rules, release metadata and service-worker cache references were checked.
- `phase36.js` passed `node --check`; `phase36.css` parsed with zero CSS syntax errors.
- All nine external image URLs returned image content during source inspection. This is an endpoint spot-check, not a guarantee of future availability on every visitor network.
- The owner supplied the live Workers URL, but the current test environment could not retrieve that host (web retrieval inaccessible; separate network request failed at DNS resolution). This does not prove the site is down. No real-browser/console production test is claimed. A nested-anchor markup issue in the homepage photo credits was corrected. See `PHASE36.1-QA.md` for the full results and limitations.


## Phase 37.0 — Website-wide duplication audit & content optimisation

- Audited all 30 declared query routes and their section mappings. The historic `?page=mountain-notes` URL remains available as an alias to the consolidated journal, giving 29 distinct content views.
- Consolidated the overlapping private Mountain Notes and Crowd & Queue observations experiences into one Crowd & Snow Journal. The unified form records crowd level, snow surface, queue length, time and notes.
- Existing private Mountain Notes data is migrated from the visitor's legacy browser-local key into the combined journal on first use. The original key is intentionally retained as a backup; migration does not delete the old data.
- Reorganised the navigation into Discover, Snow & Conditions, Trip Planning and My Guide groups. Related routes remain available; redundant top-level navigation entries were removed.
- Added `shared-data.js`, which reuses a single in-document request for each shared static dataset. The existing resort, season, pricing, road-camera and operations JSON files remain the source of truth; their contents and file paths are unchanged.
- Updated the existing app and feature modules to use the shared loader. Distinct Open-Meteo forecast/history requests remain separate because they use different data windows, variables and page interactions.
- Added route-specific descriptions, dynamic canonical URLs and Open Graph metadata in the existing query-route controller. Resort profile titles and descriptions include the selected resort.
- Updated the service-worker cache name and app shell to include the shared loader. Existing static deployment architecture, APIs, data files and declared routes are retained.
- Source checks recorded in `PHASE37-DUPLICATION-AUDIT.md`. Browser-based desktop/mobile QA, live console inspection and deployed route clicks remain outstanding because this environment has no interactive browser access.


## Phase 42 — Stage 4: Photography audit

Stage 4 audits the active image inventory and improves image presentation without changing the static HTML/CSS/JavaScript architecture, route data, maps, forecasts or deployment approach. The audit report is `PHASE42-STAGE4-PHOTOGRAPHY-AUDIT.md`. It records the 37 resort assets, four slideshow assets, known rights-verification items and browser QA limitations. Do not interpret the presence of a local image file as proof of resort identity.


## Phase 42 — Stage 5: Resort discovery and resort profile redesign

Stage 5 adds sort modes for name, prefecture, summit elevation, vertical drop, recorded course count and recorded lift count. A saved-resort filter and richer directory cards expose the available mountain facts without inventing missing values. Individual resort profiles gain a mountain-at-a-glance summary and related destinations from the same prefecture or region. Existing search, filters, favourites, compare controls, official links, maps, seasonal data and Open-Meteo integrations remain in place.

See `PHASE42-STAGE5-RESORT-REDESIGN.md` for implementation scope and verification boundaries.


## Phase 42 — Stage 6: Website-wide destination page redesign

Stage 6 adds a route-aware editorial page-intro system and a consistent presentation layer across the dedicated destination, snow, weather, camera, road, reporting, planning and utility views. It covers 28 routed views while preserving the Stage 3 homepage, Stage 5 individual resort profile, existing page sections, data sources, maps, local browser features and static Cloudflare architecture. The existing English/Japanese toggle receives translations for the new page-intro content.

Implementation and verification boundaries are documented in `PHASE42-STAGE6-WEBSITE-WIDE-REDESIGN.md`. Real-browser and production checks remain outstanding.


## Phase 42 — Stage 7: Premium motion and interaction system
- Added progressive same-site View Transitions in browsers that support cross-document navigation transitions, with graceful fallback elsewhere.
- Added staggered Stage 6 masthead entrances and profile-specific scroll reveals without duplicating the existing Phase 34 section observer.
- Added a subtle scroll-position indicator, tactile button feedback, active-navigation cues, dropdown and modal entrance motion.
- Added reduced-motion overrides and preserved the Phase 39 hero carousel and Phase 34 reveal behaviour.
- No new dependencies, frameworks, APIs or build steps were introduced. Browser and production QA remain outstanding.


## Phase 42 — Stage 8: Responsive and trilingual experience
- Replaced the binary language toggle with a persistent English, Japanese and Simplified Chinese selector.
- Reused the existing Japanese translation dictionary and added a local Simplified Chinese interface dictionary for navigation, page introductions, forms, common controls, status text, prefectures and all 37 resort names.
- Translation applies to dynamically inserted UI text and common accessibility attributes, placeholders, page metadata and image alternatives.
- Added Japanese and Chinese system-font stacks, tablet navigation, mobile form and card adjustments, larger touch targets, compact-width handling, safe-area spacing and responsive data-table scrolling.
- No translation API, third-party fonts, framework or build process was added. Native-language proof-reading, real-device QA and production deployment checks remain outstanding.


## Phase 41 — Immersive 3D Topographic Ski Trail Map Engine
- Replaced the schematic Trail Maps animation with a lazy-loaded MapLibre GL JS 3D terrain engine using AWS/Mapzen Terrarium DEM tiles.
- Added DEM-derived hillshade, OpenTopoMap contour/relief overlay, three map styles, terrain exaggeration, zoom, rotation, pitch, compass, fullscreen, metric scale and mobile touch controls.
- Added resort-scoped OpenStreetMap Overpass loading for mapped downhill pistes, aerialways, stations, peaks, mapped facilities and ski-area polygons. Queries run for the selected resort only; local cache is 12 hours.
- Added difficulty-specific piste layers, clickable feature details and approximate DEM-sampled elevation profiles where terrain values are available.
- Removed fabricated schematic piste/lift geometry. Missing route data and operating status are not invented.
- IOX-AROSA is the first researched pilot. Its official named course list is kept separate from community OSM line geometry. Browser, public tile/Overpass and Cloudflare runtime QA remain outstanding.


### Phase 41 recovery fix — MapLibre startup failure
- The MapLibre map now starts with a minimal CARTO raster basemap; optional DEM, hillshade and OpenTopoMap overlay sources are attached after the base style has loaded.
- A WebGL2/GPU/context or other MapLibre initialisation failure now switches the map container to a Leaflet + OpenTopoMap 2D fallback instead of leaving a blank canvas.
- Resort selection and community-mapped OSM piste/lift GeoJSON overlays continue to work in fallback mode, including trail difficulty filtering and selected-feature information. DEM profiles are unavailable in fallback mode.
- Status text identifies the active rendering mode and reports the initialisation reason. Browser-console and Cloudflare production verification are still required.

- The fallback status preserves the MapLibre startup error. A GPUInitializationError is reported as a WebGL2 graphics-context failure; tile/terrain/Overpass errors remain separate.


### Phase 41 screenshot follow-up — render-mode clarity
- The map frame now displays its real rendering mode instead of always claiming 3D elevation terrain.
- In 2D fallback, 3D terrain, hillshade, terrain exaggeration and unsupported separate contour-overlay controls are disabled. The OpenTopoMap basemap remains available.
- Added a Retry 3D mode action so users can retry MapLibre after enabling WebGL2 or updating their graphics/browser configuration.
- Enforced a larger map viewport and a scrollable layer panel on desktop, with responsive mobile heights.

- Retry 3D is available for both full MapLibre fallback and MapLibre basemap-without-DEM states. Startup error details remain in the status even when the selected resort has no returned OSM pistes/lifts.


### Phase 41 — individual 3D terrain previews on Trail Maps resort cards
- The Trail Maps directory now mounts a unique, tilted MapLibre DEM terrain preview for each resort card, using the resort's stored coordinates.
- Mapped OpenStreetMap downhill pistes use the difficulty palette; community-mapped lift routes are shown separately. No trail geometry is invented; missing piste coverage is labelled as terrain-only.
- Mini maps are lazy-loaded near the viewport, with at most three live preview map instances and two simultaneous initialisations. Off-screen and filtered-out maps are released to conserve GPU memory.
- Browsers without usable WebGL2 receive a clearly labelled 2D OpenTopoMap preview. Each card links to the matching resort in the full-size terrain explorer.
- DEM, hillshade and piste data are loaded independently so a missing DEM does not suppress available mapped pistes.

- A map tile or Overpass failure is isolated from the terrain preview: when DEM rendering is working, a temporary piste-data failure does not discard the 3D map.

- The card preview loader also has a bounded fallback path for browsers without IntersectionObserver, and records completed preview mounts to avoid duplicate initialisation.

## Phase 46 — Complete Photography Transformation
- Added destination-specific Japanese image-search aliases across all 37 resort records.
- Runtime Wikimedia Commons photo selection now requires a match against resort name/aliases and a reusable licence; generic snow/mountain keyword matches alone are rejected.
- Requires landscape source images at least 900×550 pixels.
- Removes six source-page-only third-party fallback photos without clear reuse permissions; uses the labelled local illustration if no suitable photo exists.
- Improves photo attribution, alt text, mobile image presentation and cache invalidation.
- See PHASE46-PHOTOGRAPHY-TRANSFORMATION.md for scope and outstanding QA.
