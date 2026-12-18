# PHASE 72 — YUKITERRA JAPAN PHOTOGRAPHY LIBRARY REFRESH

## Objective
Replace inconsistent, low-resolution and mismatched imagery with a coherent, premium Japanese alpine photography system across the homepage, resort directory, individual resort profiles, regional discovery, activity cards and supporting editorial sections.

## Non-negotiable preservation rules
- Preserve all resort records, IDs, metadata, search/filter behaviour, forecasts, weather integrations, trail-map data, lift/operations data, route links and page navigation.
- Do not modify production or merge this branch without explicit approval.
- Do not label a reference photograph as a live webcam or as a current snow/operating condition.
- Do not represent AI-generated imagery as a documentary photograph of a named resort.
- Keep image source, creator and licence metadata wherever a reusable licence requires attribution.
- Prefer destination-specific imagery. If a verified photograph is unavailable, do not silently substitute an unrelated resort or a decorative miniature illustration.

## Art direction
- Premium Japanese alpine travel editorial: natural daylight, believable snow colour, clear mountain form, detailed terrain and restrained colour grading.
- Resort photography: actual ski slopes, lift infrastructure, trail panoramas, mountain ridgelines and resort bases.
- Regional photography: a strong, recognisable landscape that belongs to the named region.
- Activity photography: the activity itself should be visible and correctly represented.
- Consistent card crops and responsive focal points; keep the source image uncropped in metadata.

## Image source policy and source priority
Do not default to Wikimedia Commons. Choose the strongest photograph for the subject, then verify the right to use it. Search across these source groups:

1. **Official resort media libraries and press galleries** — first choice for destination accuracy, resort identity, lift infrastructure and terrain. Follow each operator's media-use conditions; a press image is not automatically cleared for unrestricted use.
2. **Official prefectural / destination tourism photo libraries** — high-resolution regional and activity photography. Complete registration or applications where the library requires them.
3. **Professional stock and creator platforms** — Unsplash, Pexels and licensed stock libraries such as Adobe Stock. Check the applicable licence, model/property releases and restrictions for depicted brands, people or artwork.
4. **Photographer portfolios and specialist ski publications** — use only with a direct licence or written permission when the image is not explicitly offered for reuse.
5. **Open-licence archives including Wikimedia Commons and Openverse** — useful additional sources, not the default visual style or exclusive image pool.

Use original AI-generated artwork for atmospheric/editorial imagery when a documentary resort photograph is unavailable. Clearly treat it as illustrative; never imply that it documents a real named resort, trail, lift, current snow condition or live camera view.

For every selected image, record the destination/subject match, direct asset URL, source page, creator, applicable permission/licence, licence URL, dimensions and intended placement. Prefer downloaded, locally hosted originals or approved stock delivery URLs over fragile hotlinks. Retain visible attribution where required. Official resort feeds remain the authority for live camera images; static editorial photos must be labelled as references.

## Implementation stages
### Phase 72.1 — Photography engine and homepage foundation
- Invalidate old browser-cached resort photo results so the refreshed matching rules are applied.
- Improve resort matching using destination aliases and the curated photo-match key.
- Search English and Japanese destination queries rather than only the first two aliases.
- Remove low-resolution generic resort-mini illustrations as the silent fallback for resort profiles/cards.
- Refresh the hero and key homepage destination/tool imagery using existing, attributed destination-specific photographs.

### Phase 72.2A — Curated 20-image Pexels library
The first editorial image collection is implemented in `phase72-photo-library.js`. It contains 20 curated assets with CDN rendition URLs, photographer, Pexels source page, stated location (where known), use roles and a licence reference.

| Subject | Photographer | Source |
|---|---|---|
| Japanese winter resort panorama | Shashank Brahmavar | https://www.pexels.com/photo/rustic-ski-resort-in-japanese-winter-wonderland-31606463/ |
| Japanese snow-forest ski lift | Shashank Brahmavar | https://www.pexels.com/photo/snowy-ski-lift-in-winter-wonderland-of-japan-31676528/ |
| Japan powder skier | Shashank Brahmavar | https://www.pexels.com/photo/dynamic-skiing-adventure-in-japan-s-winter-wonderland-31676521/ |
| Japanese forest snowboarding | Shashank Brahmavar | https://www.pexels.com/photo/backcountry-snowboarding-in-japanese-winter-forest-31676538/ |
| Hakuba, Nagano mountain landscape | Gede Oka Wiranatha | https://www.pexels.com/photo/snowy-mountain-landscape-in-hakuba-japan-36472728/ |
| Yamagata gondolas | Alan Wang | https://www.pexels.com/photo/gondolas-on-a-snowy-mountain-in-yamagata-japan-31365952/ |
| Japanese mountain cable car | Shashank Brahmavar | https://www.pexels.com/photo/scenic-snowy-mountain-in-japan-with-cable-car-31606465/ |
| Japanese ski descent | Vivika Stamolis | https://www.pexels.com/photo/thrilling-ski-descent-on-snowy-mountain-slope-31112549/ |
| Japanese snow-capped mountain | Shashank Brahmavar | https://www.pexels.com/photo/snow-capped-japanese-mountain-landscape-31606417/ |
| Snowy mountain resort lodge | Sarah O'Shea | https://www.pexels.com/photo/skiing-resort-in-snowy-mountains-12003450/ |
| Yuzawa, Niigata winter ski scene | Maheshwaran Shanmugam | https://www.pexels.com/photo/people-skiing-in-winter-19810895/ |
| Snowshoe / winter mountain hiker | Matias Mango | https://www.pexels.com/photo/person-hiking-on-snowy-mountain-4893872/ |
| Children in snow | Heather Jonasson | https://www.pexels.com/photo/backview-of-children-on-a-snow-covered-ground-11606933/ |
| Alpine zipline activity (Tirol, Austria) | winter visual | https://www.pexels.com/photo/adventurer-ziplining-across-alpine-waterfall-33310152/ |
| Japanese winter forest skiing | Shashank Brahmavar | https://www.pexels.com/photo/winter-skiing-adventure-in-snowy-japanese-forest-31676526/ |
| Hokkaido snow rafting | Ryan Lee | https://www.pexels.com/photo/snow-rafting-adventure-in-hokkaido-japan-31944787/ |
| Snow tubing | Igor Photography | https://www.pexels.com/photo/person-snow-tubing-down-a-snowy-hill-in-winter-35817892/ |
| Snow fat-bike riders | Dmitrii Eremin | https://www.pexels.com/photo/people-riding-bikes-in-snow-in-winter-countryside-15742721/ |
| Snowmobile rider | Tim Nullmeier | https://www.pexels.com/photo/unrecognizable-man-riding-snowmobile-on-snow-slope-at-winter-day-4064674/ |
| Snowy forest path | Mikhail Peace | https://www.pexels.com/photo/snow-in-forest-in-winter-20236218/ |

All 20 are linked to the Pexels License: https://www.pexels.com/license/. Photographer attribution is retained in the library and in resort image overlays as a courtesy. Pexels stock imagery is not presumed to depict a named resort. Where the photographed location is unknown or only a broad country/region is given, cards explicitly label the image as an editorial reference rather than as that resort's documentary photo.

Implementation completed in this stage:
- The library is loaded before `app.js` and precached by the service worker.
- The home hero, region cards, destination cards, toolkit cards, experience cards, winter escape feature and activity cards now use curated Pexels photography.
- Resort directory cards and the resort photo frame use the Pexels library as their first-choice editorial image. The image overlay states that it is not a resort-specific documentary photo.
- Static images used for webcam and road-camera discovery remain explicitly labelled as reference imagery, not live feeds. The zipline activity tile uses a licensed alpine zipline photograph from Tirol, Austria; it is an activity illustration, not evidence of a Japanese resort offering that activity.
- Resort photo browser cache key was bumped to v14 so prior image selections are not reused.

### Phase 72.2B — Destination-specific resort images
- Continue sourcing exact operator- or destination-specific images for all active resort records where rights allow.
- Replace representative/editorial fallback images only when the exact resort match has been verified.
- Keep unverified resort names and images distinct; never create a false match.


### Phase 72.2B — Destination-specific resort photography

Implementation details and the release gate are recorded in [PHASE72-2B-DESTINATION-RESORT-PHOTOGRAPHY.md](../PHASE72-2B-DESTINATION-RESORT-PHOTOGRAPHY.md).

Source changes on `phase-72-2b-destination-resort-photography`:
- Destination-first card rendering: exact licensed resort image → curated licensed destination image → labelled Pexels editorial reference.
- Increased destination-result confidence and retained minimum landscape-resolution and reusable-licence checks.
- Confirmed Japanese/English photo-query coverage for all 101 entries in the active `data/resorts.json` dataset.
- Added a profile-photo bridge using the same v15 photo cache as directory cards, with late related-card handling.
- Disabled the previous Phase 52.1 profile photo discovery fallback while the new bridge is active.
- Bumped the service-worker cache revision and precached the bridge.
- Added an Unazuki Snow Park fallback from its recorded public-domain Commons source.

**Source implementation:** committed.  
**Cloudflare preview and live image QA:** pending.  
**Production:** unchanged.

### Phase 72.3 — Site-wide photography quality assurance

The source corrections, static audit results, browser QA runner and live acceptance gate are documented in [PHASE72-3-SITEWIDE-PHOTOGRAPHY-QA.md](../PHASE72-3-SITEWIDE-PHOTOGRAPHY-QA.md).

Implemented on `phase-72-3-sitewide-photography-qa`:
- Prevent unrelated regional photos from being randomly selected as universal resort-profile fallbacks; general Japan-wide editorial imagery is used for other destinations.
- Disable the Phase 52.2, 52.3 and 52.5 legacy profile recovery handlers while the Phase 72.2B profile bridge is active, preventing old miniature illustrations from overriding resort photography.
- Correct misleading homepage image descriptions.
- Add visible photographer/source and licence captions to all four hero slides, six homepage toolkit photographs and four regional experience photographs.
- Add `scripts/phase72-3-static-audit.mjs` and `scripts/phase72-3-photography-qa.mjs` for repeatable static and browser checks.
- Bump the service-worker cache revision to `yukiterra-japan-phase72-3-photography-qa-r1`.

**Static source/repository audit:** PASS (101 resort records, 101 Japanese query records, 20 unique editorial images, 14 visible homepage photo-credit placements, 0 missing homepage alt attributes, 0 missing local HTML references, 0 missing service-worker precache assets, JavaScript syntax checks pass).

**Live CDN/image matching and desktop/mobile browser QA:** pending a deployed Phase 72.3 preview. Production remains unchanged.

### Phase 72.3 — Site-wide image QA
- Verify CDN image requests, broken-image fallback, credits, mobile crops and responsive loading in the Cloudflare preview.
- Review every homepage/editorial card, all resort directory cards and full resort profile photo frames.
- Verify webcam and road-camera imagery remains clearly labelled as reference photography.
- Verify resort data and non-photo page behaviour remain unchanged.

## Acceptance criteria
- No resort is represented by an unrelated destination photograph.
- No tiny miniature illustration is presented as resort photography.
- Static images are never presented as live camera feeds.
- Image failures have a graceful, honest fallback.
- Existing data and interactions are preserved.
- Preview deployment and browser-level visual testing are recorded separately from source changes.

## Current status
Phase 72.2A source changes are committed on `phase-72-photography-library-refresh`, created from the recovered Phase 71 baseline. GitHub source integration is complete for the 20-image library and current card targets. Cloudflare preview deployment, image CDN loading and browser-level visual QA remain unverified. Production has not been changed.
