# PHASE 49 — DIRECT RESORT PROFILE EXPERIENCE

## Objective
Make the existing full individual resort profile the default destination whenever a visitor selects a resort. The profile is already data-driven and shared across the 37 resort records; this phase changes navigation rather than duplicating profile pages.

## Behaviour changes
- Selecting any resort card body opens `?page=resort&id=<resort-id>` directly.
- Keyboard activation (Enter or Space) on a resort card opens the same full profile.
- The existing explicit “Explore resort” link continues to open the same profile.
- Resort map popup links open the full profile directly.
- “Resort details” actions in the resort status directory open the full profile.
- Saved-resort “View” actions open the full profile.
- Compare and favourite controls remain independent and do not trigger profile navigation.
- The existing quick-view modal remains available in the code but is no longer the default destination for resort discovery.

## Profile experience retained
The existing Phase 22 individual profile renderer remains the single shared template. It includes the destination hero, overview, seasonal schedule and ticket references, mountain statistics, riding levels, terrain mix, activities, highlights, coordinate-based model weather, trail-map links, webcams, access, sources and related resorts. Data gaps remain labelled rather than invented.

## Compatibility and release
- Existing `?page=resort&id=...` URLs remain unchanged and shareable.
- All 37 resort IDs and resort records are preserved.
- Phase 41 terrain explorer and all other feature routes remain unchanged.
- Offline cache revision is updated for Phase 49.
- No production deployment or merge is performed by this phase.

## QA checklist
- [ ] Open at least one resort from the directory by tapping the card image/body.
- [ ] Confirm the URL contains `page=resort&id=<id>` and the full profile appears.
- [ ] Test the explicit Explore resort link.
- [ ] Test keyboard Enter/Space on a card.
- [ ] Test map popup and saved-resort View navigation.
- [ ] Confirm compare and favourite controls still work without navigating.
- [ ] Check a profile with missing mountain data to confirm “Not recorded”/verification labels remain honest.
- [ ] Test the full profile at mobile and desktop widths.
