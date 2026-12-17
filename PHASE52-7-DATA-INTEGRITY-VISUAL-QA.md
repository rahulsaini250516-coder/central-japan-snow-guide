# Phase 52.7 — Data Integrity & Visual QA

## Scope
- Preserve the Phase 52.6 resort-profile architecture and all existing features.
- Clarify the IOX-AROSA ticket-price discrepancy without overwriting either source record.
- Improve basic image accessibility fallback handling.
- Add responsive styling for the clarification panel.

## IOX-AROSA price audit
The resort pricing dataset records the operator's ordinary-day adult 1-day ticket at ¥5,000, reviewed 16 December 2026. The profile's seasonal comparison block separately records a ¥5,500 ticket-counter benchmark. The PDF displayed both amounts in different sections without sufficiently explicit differentiation. Phase 52.7 adds a note explaining that these are distinct references and links to both sources. No source value is silently changed.

## QA safeguards
- Clarification appears only on the IOX-AROSA profile and only when both expected values are present in the rendered page.
- The note is inserted into the existing Sources section; no new dashboard module is added.
- Image elements missing an alt attribute receive an empty alt attribute; image-only links receive an accessible name when the image has useful alt text.
- Existing photo fallback, camera honesty, weather provenance, and source panels remain untouched.

## Validation
- JavaScript syntax validation: pending local/browser execution.
- CSS structure validation: pending.
- Desktop/tablet/mobile visual QA: pending.
- Cross-resort profile QA: pending.
- Cloudflare deployment/preview: not performed.
