# Phase 52.3 — Resort Profile Image Recovery, Layout Correction & Content Quality Audit

## Scope
Builds on Phase 52.2 without replacing resort data, the profile renderer, navigation, webcam destinations, weather services or the existing 3D trail-map experience.

## Changes
- Adds a dedicated image recovery controller for resort hero images, related-resort cards and webcam preview photographs.
- Uses existing destination-specific `assets/resort-mini/<resort-id>.webp` assets as the local recovery source.
- Retains remote/editorial photographs when they load; failed or stalled requests recover to the local resort image.
- Uses a generic winter photograph only as a last-resort hero fallback and labels it illustrative, not resort-specific.
- Keeps webcam fallback photographs explicitly labelled `RESORT PHOTO · NOT LIVE`.
- Corrects nested dashboard panel sizing and grid alignment while retaining the 12-column desktop composition.
- Adds a forecast provenance note only when equivalent model/operator context is absent.
- Shows an explicit unavailable state rather than a black or empty related-resort media block.

## Content integrity
- Does not invent live snow depth, lift status, opening hours, operating dates, ticket prices or webcam feeds.
- Keeps forecast/model values distinct from operator-reported conditions.
- Existing resort data and source links remain authoritative; missing values stay unavailable or not reported.

## Validation
- JavaScript syntax and CSS structural checks are performed before review.
- Existing local resort-mini image assets for Tateyama Sanroku, IOX-AROSA, Ushidake Onsen and Taira Ski were confirmed present in the repository.
- Browser/Cloudflare preview checks at desktop, tablet and mobile widths remain required. Code-level validation is not a substitute for visual approval.
