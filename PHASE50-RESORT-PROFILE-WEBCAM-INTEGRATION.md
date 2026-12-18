# PHASE 50 — RESORT PROFILE WEBCAM INTEGRATION

## Goal
Display every camera recorded for a resort on that resort's individual profile while preserving the separate all-resorts Webcams directory exactly as it is.

## Implementation
- Profile webcam cards are rendered from the existing `resort.webcams` array in `data/resorts.json`.
- Every valid HTTPS camera URL is included; no camera records are moved or deleted.
- Where a provider preview URL exists, display it. YouTube camera links use a YouTube thumbnail fallback.
- Preview stills refresh periodically using each camera's recorded refresh interval.
- YouTube cameras have an on-demand embedded player using youtube-nocookie.com; playback does not start until the visitor taps Play.
- Non-embeddable sources retain original-provider links and optional alternative viewer links.
- Failed preview images show an availability note while preserving the original camera link.
- Responsive profile layout adapts to desktop, tablet and mobile.
- Dedicated Webcams page, filters, counts, cards and preview interactions are not modified.

## Data integrity
The existing resort webcam records remain the single source of truth. No camera URLs, labels, counts or resort associations are invented.

## QA
- [ ] Check a resort with multiple YouTube cameras.
- [ ] Check a resort with a still-image camera.
- [ ] Check a resort with an external-only camera.
- [ ] Check a resort with no matched camera link.
- [ ] Confirm all camera records for a selected resort appear.
- [ ] Confirm the dedicated Webcams page remains unchanged.
- [ ] Test mobile and desktop layouts.
