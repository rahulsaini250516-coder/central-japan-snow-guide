# Phase 46 — Complete Photography Transformation

**Product:** YUKITERRA JAPAN  
**Repository:** rahulsaini250516-coder/central-japan-snow-guide  
**Branch:** phase-46-complete-photography-transformation  
**Base:** phase-45-immersive-visual-rebirth  
**Scope:** all 37 resort records and every resort-detail photo carousel.

## Objective

Replace broad, generic resort-photo discovery with destination-specific, licence-aware image selection. Make image quality, relevance, attribution and fallback behaviour consistent across desktop and iPhone.

## Changes implemented

1. Added Japanese search aliases to the 28 resort records that previously had only English photo queries. All 37 resorts now have destination-specific Japanese query coverage.
2. Added a destination relevance scorer that evaluates the resort's name, explicit photo query and Japanese aliases against the Commons file title, description and object name. Generic words such as "ski", "snow", "winter" and "mountain" do not qualify a result by themselves.
3. Added minimum image-quality gates: source image at least 900×550 pixels and landscape ratio between 1.12 and 2.45. The Commons API is asked for 1600px thumbnails.
4. Restricted runtime photo discovery to Wikimedia Commons images with an explicit CC BY, CC BY-SA, CC0 or public-domain licence. Non-commercial, no-derivatives and unknown/source-page-only licences are rejected.
5. Removed six fallback image entries that linked to third-party tourism/travel source pages without a clear reuse licence. If no suitable licensed, destination-matched image is found, the site uses its existing clearly labelled local illustrative visual rather than an unlicensed photograph.
6. Improved dynamic photo alt text using the Commons file title and made fallback credits link to the actual licence details rather than a generic "Source" label.
7. Added a dedicated responsive photography presentation layer with readable credit overlays, consistent image crops, carousel control contrast and unavailable-image handling.
8. Bumped the resort-photo localStorage cache key and service-worker cache revision to prevent old broad-search results persisting after the upgrade.

## Resort coverage

- Resort records: 37 (unchanged).
- Japanese photo alias coverage: 37/37.
- Existing Japanese aliases retained for the first nine Hokuriku resorts.
- New Japanese aliases added for the remaining 28 resorts.
- Resort IDs, operator URLs, coordinates, pricing, operations, weather and trail-map data are not changed.

## Licence and source policy

Wikimedia Commons imageinfo metadata is used to inspect LicenseShortName, LicenseUrl, Artist/Credit, source file page and source image dimensions. Image discovery only accepts images with an explicit reusable licence and matching resort identity/area. Source-page-only permissions are not treated as reuse rights.

References:
- MediaWiki Imageinfo API: https://www.mediawiki.org/wiki/API:Imageinfo
- Wikimedia Commons machine-readable metadata: https://commons.wikimedia.org/wiki/Commons:Machine-readable_data
- Wikimedia attribution and licence guidance: https://attribution.wikimedia.org/attribution-signals/license.html

## Honest verification status

**Source changes implemented:** yes.  
**37 resort records preserved:** yes.  
**Japanese alias coverage:** source-checked, 37/37.  
**Unlicensed third-party fallback entries removed:** source-checked, 6.  
**Runtime Commons search relevance and image-quality gates:** implemented; live per-resort results still require browser validation.  
**Visual authentication of every returned resort photograph:** pending.  
**External image HTTP response and thumbnail load tests:** pending.  
**iPhone and desktop rendering QA:** pending.  
**Cloudflare preview build:** pending.

This phase does not claim all 37 resorts already have verified documentary photographs. A resort with no matching, adequately sized, permissively licensed result intentionally retains a labelled illustrative fallback rather than showing unrelated or unlicensed imagery.
