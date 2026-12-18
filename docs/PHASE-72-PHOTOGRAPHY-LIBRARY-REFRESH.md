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

### Phase 72.2 — Resort photo library
- Audit all active resort records, not just the legacy 37-resort dataset.
- Curate destination-specific images for each active resort where suitable reusable imagery is available.
- Use consistent, high-resolution primary images and a small complementary gallery where verified.
- Keep unverified resorts clearly marked rather than inventing a match.

### Phase 72.3 — Remaining editorial photography and QA
- Refresh activity, regional, nearby-guide and other editorial image cards.
- Check image loading, credits, broken-image fallback, responsive crops and lazy loading.
- Verify that resort data and non-photo page behaviour remain unchanged.

## Acceptance criteria
- No resort is represented by an unrelated destination photograph.
- No tiny miniature illustration is presented as resort photography.
- Static images are never presented as live camera feeds.
- Image failures have a graceful, honest fallback.
- Existing data and interactions are preserved.
- Preview deployment and browser-level visual testing are recorded separately from source changes.

## Current status
Phase 72.1 is in progress on a new development branch created from the recovered Phase 71 baseline. This document records scope and safeguards; it does not imply that the preview has been deployed or visually tested.
