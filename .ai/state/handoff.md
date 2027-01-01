# Handoff

- **From:** Codex, cloud · **At:** 2027-01-01 · **CI:** green at `778fdf2`. Check the F-007 push separately.

## I was doing

F-007, history integrity. The fresh S10 restore had the same finish number as the stored frame. Reopening a timed-out finish could see older hidden items in its own merged history. Covered both with and without a swap before the first finish.

## Exact next step

F-008. Check the gap between the delete and save buttons of B02 from S10 in app/src/ui/sheets.tsx and app/src/style.css. F-004 follows.

## Open context

- Keep the full visible frame, every set and tombstone when checking for a concurrent write. Do not merge first and then use the merged frame as the reference for holds.
- Recheck G7-4-16 with two devices when sync is ready. Two-window fuzz finds wrong totals and missing sets but cannot tell a correct block from a false one.
- The owner reported disabling Supabase registration and creating an account on 2026-12-30. The app connection is unverified. Work locally first.
- Playwright Chromium installed in this workspace with PLAYWRIGHT_BROWSERS_PATH=/tmp/fitt-pw. No Safari, VoiceOver or physical iPhone checks here.
