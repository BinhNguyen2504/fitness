# Handoff

- **From:** Codex, cloud · **At:** 2027-01-01 · **CI:** green at `ed6f4c4`. Check the F-008 push separately.

## I was doing

F-008. Added 8 px between the scrolling history actions and Save in B02. The gap assertion failed on the old build and passed after the change, including the existing delete and undo checks in S10-6. Checked four Chromium viewport sizes.

## Exact next step

F-004. Read S11, S12 and D06 before adding auth. Test first and repeat sign-in with a fake service. Keep the account ID bound to local data. Test logout guards before any local clearing.

## Open context

- Keep the full visible frame, every set and tombstone when checking for a concurrent write. Do not merge first and then use the merged frame as the reference for holds.
- Recheck G7-4-16 with two devices when sync is ready. Two-window fuzz finds wrong totals and missing sets but cannot tell a correct block from a false one.
- F-007 CI passed. Final fuzz seeds 110719 and 110741 passed 250 sequences each, with 17,566 actions in total.
- The owner reported disabling Supabase registration and creating an account on 2026-12-30. The app connection is unverified. Work locally first.
- Playwright Chromium installed in this workspace with PLAYWRIGHT_BROWSERS_PATH=/tmp/fitt-pw. No Safari, VoiceOver or physical iPhone checks here.
