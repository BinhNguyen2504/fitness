# STATE

Overwrite this file, do not append. At most 60 lines.

- **Phase:** 5 (implementation, G7)
- **Milestone:** 7 (G7-7, installation from the production address). Milestone 6 is closed in `docs/05-release/milestone-6.md`.
- **Active task:** F-021 (CR-05). F-006 (G7-7) waits for the owner's iPhone. The owner allowed the first connected release on 2027-01-02 (`docs/HANDOFF.md`). `app/vercel.json` builds the connected app. The build ends with `app/tools/wait-ci.mjs`, which holds the address until `release-check` passes (measured at `c6728c6`). Vercel's own Deployment Checks do not hold the `*.vercel.app` address.
- **Blockers:** none for coding. The owner moved R4 and R5 to before the first real workout (CR-02 v1.4, 2027-01-02). Still open with the owner: sign-in on the production address, real iPhone (R4, R5, NT-23, S03-24, S12-10). Expert assessment O-03 is pending. Use the Vercel connector labelled “fitness and finance”.
- **Last CI status:** green at `00e1185`. First connected release: `df33d32`, live on the production address. Milestone 6 smoke was green at `0dda5b2`.
- **CI fix attempts:** 0 outstanding. The workflow validation failure at `b917830` was resolved in one follow-up.

Turn and version: `docs/WORKFLOW.json`. G7-4 v1.7 is approved, G7-5 v1.0 is reopened as CHANGES_REQUESTED, round 1 (reason in `docs/HANDOFF.md`). The next `submit G7-5 v1.1` is round 2 of 3.

Codex Cloud handed off to Claude Code at the owner's request. `handoff.md` is older than this file.

G7-5, G7-6 and G7-7 are built in order and handed over together in one review cycle (owner's decision of 2026-12-30, `docs/HANDOFF.md`).

## Next actions

1. The owner approved all screens on 2027-01-02 (“Duyệt, làm luôn”). Direction A is in the app (F-017 to F-020, CR-04). Next is F-021 (CR-05): Vietnamese and English, one exercise name per language. Its acceptance cases are S04-12, S05-7, S11-10, S12-12, S12-13. The language row in S12 appears only with F-021.
2. The owner wants the work to stop at the next gate (hand-over of G7-5 v1.1) so that Codex can go on.
3. Go through the six P3 points of `docs/reviews/G7-5-v1.0-r1-371a4c5b9da8.md` before the next hand-over. G7-5-01 and G7-5-02 are fixed and have browser cases. G7-7-01 is settled by CR-02 v1.4.
4. Hand over G7-5 v1.1, round 2.
5. Record the owner's iPhone and sign-in results in `docs/qa/phan-7.md` when they come, then close F-006 and milestone 7.
6. Open question to the owner: other people using the app. Accounts made by hand, or sign-up in the app. Needs a change request, because YC-34 and D01 section 7 say one person. The sign-up screens in the preview are pictures only.
