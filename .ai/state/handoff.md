# Handoff

<!-- Overwrite. At most 60 lines. Only what the other files do not show. -->

- **From:** Claude Code, cloud · **At:** 2027-01-01 · **CI:** green at `78312d0`; the commit with this file is followed by its own run

## I was doing

Closed milestone 4. Nothing is half done. The owner asked, in their words: "Khi done milestone 4 thì ngưng để tôi chuyển sang cho codex tiếp tục công việc".

## Exact next step

F-007, in `app/src/store.ts`, function `put`: it calls `holds` only when the two versions have a different number of finishes. Write the browser case for G7-4-16 in `app/test/phan-4.mjs` first, from the steps in `docs/reviews/G7-4-v1.7-r2-c5f1083f2560.md`.

## Open context

- **G7-4-16:** the reviewer let `holds` run also when the numbers are equal, in a copy. That case passed, the full suite was not run with it. A normal delete and undo in S10 must still work.
- **Rejected for G7-4-15, do not bring back:** merging with the waiting version before the gate. A change of another window could then pass the gate unchecked. Reasons: `.ai/state/decisions/2027-01-01-g7-4-merge-gate.md`.
- **The owner's condition for merging:** fix the root cause; if a merge is not safe, block it and keep the data; no patches per case. It applies to sync as well.
- `test/fuzz.mjs hai` cannot tell a correct block from a false one. It finds wrong totals and lost sets only. It builds into `app/dist-chuoi-*` and removes the folder unless it is stopped.
- While testing, one page reloaded by itself once. Cause unknown, the same seed passed again. Noted in `docs/qa/phan-4.md`.
- The case G7-2-04 (3D pose) failed once for the reviewer while the machine was busy, and passed alone and in a full run. Run the browser suite on an idle machine.
- `ai claim` works only inside one copy when it runs in Claude's cloud: the remote refuses the claim. Codex will not see a claim from there, and none is held now.
- Playwright is now a dependency of `app/` at 1.63.0. A new machine needs `npx playwright install chromium` once.
- Not verified: Codex on this repository since the boilerplate was adopted, Safari, VoiceOver, a real iPhone, two devices.
- The owner said on 2026-12-30 that sign-up is off and an account exists in Supabase. Nobody has checked the connection.
