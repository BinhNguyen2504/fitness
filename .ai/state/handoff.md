# Handoff

- **From:** Codex, cloud · **At:** 2027-01-01 · **CI:** green at `651593d`. Check the F-004 push separately.

## I was doing

F-004. Added a connected build with S11, an IndexedDB account binding, temporary sessions for reauthentication and guarded local sign-out. The Chromium test in `app/test/auth.mjs` covers errors, expiry, cancelling an in-flight sign-in, a different account, two tabs and an unavailable logout endpoint. See `app/README.md` for build and test commands.

## Exact next step

F-009. Review `app/supabase/schema.sql` and the D06A sync contract against local Postgres. Use the G6 spike for evidence. Next wire the sync client to current same-owner sessions, keeping expired sessions and epoch changes from consuming queued data. F-010 and F-011 follow.

## Open context

- Keep the full visible frame, every set and tombstone when checking for a concurrent write. Do not merge first and then use the merged frame as the reference for holds.
- Recheck G7-4-16 with two devices when sync is ready. Two-window fuzz finds wrong totals and missing sets but cannot tell a correct block from a false one.
- F-007 CI passed. Final fuzz seeds 110719 and 110741 passed 250 sequences each, with 17,566 actions in total.
- The owner reported disabling Supabase registration and creating an account on 2026-12-30. The app connection is unverified. Work locally first.
- Auth tests use a fake service. Verify RLS and registration separately. S11-6, S11-8 and S11-9 need two devices and the full sync path. Sign-out while data is pending stays blocked until sync or a verified backup is available.
- Playwright Chromium installed in this workspace with PLAYWRIGHT_BROWSERS_PATH=/tmp/fitt-pw. No Safari, VoiceOver or physical iPhone checks here.
