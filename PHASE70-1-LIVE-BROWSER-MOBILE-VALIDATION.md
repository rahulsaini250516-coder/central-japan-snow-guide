# Phase 70.1 — Live Browser & Mobile Experience Validation

**Project:** YUKITERRA JAPAN  
**Base branch:** \`phase-70-directory-quality-audit\`  
**Working branch:** \`phase-70-1-browser-mobile-validation\`  
**Scope:** Read-only live-site validation. No production deployment, merge, or data mutation.

## Validation status

**Harness committed; live validation pending a preview URL and browser runtime.**

The Phase 70.1 browser runner is \`scripts/phase70-1-browser-mobile-validation.mjs\`. It uses Playwright Chromium and tests the supplied URL only. It does not deploy or modify the site.

The repository does not currently provide a deployed Phase 70 preview URL. The production URL is not a substitute for a development preview because it may not contain the Phase 70/70.1 branch changes. No claim is made that live browser or mobile tests have passed.

## Test matrix

The runner checks 14 routes at two viewport profiles:

| Profile | Viewport | Input mode |
|---|---:|---|
| Desktop | 1440 × 900 | Mouse / keyboard |
| Mobile | 390 × 844 | Touch emulation |

Routes:
- Home
- Resort directory
- Webcams
- Snow report
- Live intelligence
- Snow intelligence
- Seasonal status
- Live conditions
- Lift status
- Trail maps
- Resort map
- Resort comparison
- Road cameras
- Resort data intelligence

## Automated checks

For each route and viewport:
- HTTP navigation response and document readiness.
- Page-mode routing and main-content visibility.
- Horizontal document overflow.
- Images missing \`alt\` attributes.
- Buttons without visible text or accessible name.
- Number of visible primary sections.
- JavaScript page errors and console errors.

Additional directory checks:
- Webcam grid and summary exist and camera cards render.
- Resort directory grid exists and resort cards render.

Optional screenshots are saved under \`phase70-1-artifacts/<viewport>/\`. Machine-readable results are saved to \`phase70-1-artifacts/results.json\`.

## Run instructions

From the repository root:

\`\`\`bash
npm install --no-save playwright
npx playwright install chromium
node scripts/phase70-1-browser-mobile-validation.mjs https://YOUR-PHASE-70-PREVIEW-URL
\`\`\`

To capture full-page screenshots:

\`\`\`bash
node scripts/phase70-1-browser-mobile-validation.mjs https://YOUR-PHASE-70-PREVIEW-URL --screenshots
\`\`\`

Do not substitute the production URL when the goal is to certify Phase 70 branch changes.

## Manual acceptance checks

After automated runs, manually verify:
1. Header, navigation drawer, dropdowns, and language switch on touch.
2. Search, filters, sorting, reset controls, and pagination in the resort directory.
3. Resort profile open/close, map modal, and back navigation.
4. Webcam preview fallbacks, original-provider links, and embedded YouTube player.
5. Trail map zoom, pan, controls, and mobile gesture conflicts.
6. Forecast charts, historical data, and responsive map interactions.
7. Focus visibility, keyboard traversal, dialog focus behavior, and reduced-motion preference.
8. Service-worker update behavior, stale-cache recovery, and offline fallback.
9. No clipped cards, overlapping controls, unreadable labels, or horizontal scrolling at 360, 390, 430, 768, 1024, and 1440 CSS pixels.

## Release gate

Phase 70.1 is not release-certified until:
- A Phase 70/70.1 preview URL is available.
- The automated matrix completes against that preview.
- Desktop and real-device mobile checks are reviewed.
- Failures are fixed and the matrix is rerun.
- The user explicitly approves any production release.

**Production remains unchanged.**
