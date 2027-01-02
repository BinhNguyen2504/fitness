# STATE

Overwrite this file, do not append. At most 60 lines.

- **Phase:** 5 (implementation, G7)
- **Milestone:** 7 (G7-7, installation from the production address). Milestone 6 is closed in `docs/05-release/milestone-6.md`.
- **Active task:** F-006 (G7-7). The owner allowed the first connected release on 2027-01-02 (`docs/HANDOFF.md`). `app/vercel.json` builds the connected app. The build ends with `app/tools/wait-ci.mjs`, which holds the address until `release-check` passes (measured at `c6728c6`). Vercel's own Deployment Checks do not hold the `*.vercel.app` address.
- **Blockers:** none for coding. The owner moved R4 and R5 to before the first real workout (CR-02 v1.4, 2027-01-02). Still open with the owner: sign-in on the production address, real iPhone (R4, R5, NT-23, S03-24, S12-10). Expert assessment O-03 is pending. Use the Vercel connector labelled “fitness and finance”.
- **Last CI status:** green at `00e1185`. First connected release: `df33d32`, live on the production address. Milestone 6 smoke was green at `0dda5b2`.
- **CI fix attempts:** 0 outstanding. The workflow validation failure at `b917830` was resolved in one follow-up.

Turn and version: `docs/WORKFLOW.json`. G7-4 v1.7 is approved, G7-5 v1.0 is reopened as CHANGES_REQUESTED, round 1 (reason in `docs/HANDOFF.md`). The next `submit G7-5 v1.1` is round 2 of 3.

Codex Cloud handed off to Claude Code at the owner's request. `handoff.md` is older than this file.

G7-5, G7-6 and G7-7 are built in order and handed over together in one review cycle (owner's decision of 2026-12-30, `docs/HANDOFF.md`).

## Next actions

1. **Wait for the owner's yes to the screens.** They chose direction A, then asked to see every screen first, future sign-up included. Overview images were sent on 2027-01-02. The code behind them is `.ai/state/drafts/ui-a-preview.patch` (applies to `app/src` at `00e1185`, type-checks and builds, no E2E run, not product code).
2. After the yes: write CR-04 (direction A, results chart LS-06, library shelves, motion, celebration on S08) and CR-05 (Vietnamese and English, one exercise name per language), update D01, D03, screen specs and traceability, then build F-017 to F-021. What the draft lacks: real English (the previews only swapped words on the page), a working language switch, screen and button motion, contrast of the red muscle on lit walls, 320 px, landscape and large text.
3. Go through the six P3 points of `docs/reviews/G7-5-v1.0-r1-371a4c5b9da8.md` before the next hand-over. G7-5-01: S08 must not say “Đã lưu” when another device deleted the session.
4. Hand over G7-5 v1.1, round 2.
5. Record the owner's iPhone and sign-in results in `docs/qa/phan-7.md` when they come, then close F-006 and milestone 7.
6. Open question to the owner: other people using the app. Accounts made by hand, or sign-up in the app. Needs a change request, because YC-34 and D01 section 7 say one person. The sign-up screens in the preview are pictures only.
