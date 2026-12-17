# YUKITERRA JAPAN — Phase 52.1 Premium Resort Photography

## Objective
Replace weak or empty resort-profile image treatments with destination-matched photography, resilient image loading, and honest webcam preview fallbacks. Phase 52.1 is an additive follow-up to the Phase 52 dashboard and does not redesign its information architecture.

## Implemented
- Added a dedicated Phase 52.1 photography runtime and stylesheet, loaded after Phase 52.
- Added curated, destination-specific image selections for four Toyama resorts:
  - Tateyama Sanroku — official resort course photography.
  - IOX-AROSA — Visit Toyama image gallery.
  - Ushidake Onsen — travel photography with source-page attribution.
  - Taira Ski Area — Nanto tourism image.
- Added broader location-aware Wikimedia Commons image discovery for other resort profiles, using resort names, Japanese aliases, area and prefecture search phrases.
- Added a v12 local photo cache, with v11 and v10 compatibility retained.
- Updated the existing profile renderer and Phase 52 image helper to read v12 first.
- Related-resort cards now use destination photos when available and display a compact source credit.
- Hero images use a lighter photographic treatment and a designed glacier-toned fallback instead of an empty dark rectangle.
- Webcam previews now try a stable YouTube poster, then use a resort photograph if the thumbnail is unavailable.
- Camera fallback imagery is explicitly labelled "RESORT PHOTO · NOT LIVE"; it is never presented as a current camera frame.
- Webcam cards without a preview URL also receive a resort-photo fallback when one is available.
- Failed image requests use designed visual states rather than leaving a black image panel.
- Disabled the Phase 52 legacy photo discovery call so Phase 52.1 owns the new photo-loading flow.
- Updated the service-worker cache version and precache list.
- Updated PHOTO-CREDITS.md with the curated source pages.

## Coverage
The data file contains 37 resort records. Every resort profile uses the Phase 52.1 discovery flow when opened; the current resort and its three related resorts are loaded lazily for that profile visit. Curated Toyama images are supplied for the four listed resorts; remaining destinations use location-aware Wikimedia Commons search and a graceful branded fallback if no suitable result is found.

## Data integrity
- Resort photographs are not represented as live snow conditions.
- Static photographs used in webcam cards are explicitly labelled as photographs, not live camera frames.
- Original camera links and YouTube playback actions remain available.
- Image credits link to their source pages where recorded.
- No resort conditions, webcam status or operating status are fabricated.

## Validation performed
- JavaScript syntax checks passed for Phase 52.1, Phase 52, Phase 22 and the service worker.
- CSS brace balance passed.
- index.html references both Phase 52.1 assets in the correct load order.
- service-worker.js cache version and asset precache entries verified.
- v12 cache priority verified in Phase 22 and Phase 52.
- Confirmed the project still contains all 37 resort records.
- Confirmed the four curated Toyama image URLs resolve in web preview for Tateyama, IOX-AROSA and Taira; Ushidake image URL is sourced from its travel listing and should be checked in the Cloudflare preview.

## Preview QA required
Cloudflare preview must be checked at desktop, tablet and mobile widths:
1. Tateyama Sanroku hero and three related-resort photographs.
2. Webcam poster load/failure and "RESORT PHOTO · NOT LIVE" fallback label.
3. Hero and related image cropping, credits and responsive behavior.
4. At least one resort outside Toyama to validate Commons search.
5. No black/empty image panels, broken-image icons or console errors.
6. Existing dashboard, trail explorer, navigation, save/share and webcam play controls remain functional.

This pull request is a draft and must not be merged until preview QA is complete.
