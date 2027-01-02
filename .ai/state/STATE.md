# STATE

Overwrite this file, do not append. At most 60 lines.

- **Phase:** 5 (implementation, G7)
- **Milestone:** 7 (G7-7, installation from the production address). Milestone 6 is closed in `docs/05-release/milestone-6.md`.
- **Active task:** none. F-006 (G7-7) waits for the owner's iPhone. The owner allowed the first connected release on 2027-01-02 (`docs/HANDOFF.md`). `app/vercel.json` builds the connected app. The build ends with `app/tools/wait-ci.mjs`, which holds the address until `release-check` passes (measured at `c6728c6`). Vercel's own Deployment Checks do not hold the `*.vercel.app` address.
- **Blockers:** none for coding. The owner moved R4 and R5 to before the first real workout (CR-02 v1.4, 2027-01-02). Still open with the owner: sign-in on the production address, real iPhone (R4, R5, NT-23, S03-24, S12-10). Expert assessment O-03 is pending. Use the Vercel connector labelled “fitness and finance”.
- **Last CI status:** green at review commit `1d86d85` ([run 53269561262](https://github.com/BinhNguyen2504/fitness/actions/runs/53269561262)). First connected release: `df33d32`, live at the production address.
- **CI fix attempts:** 0 outstanding.

Turn and version: `docs/WORKFLOW.json`. G7-5 v1.1, round 2, is `CHANGES_REQUESTED` at review commit `1d86d85`. The developer has the turn. The result covers G7-5, G7-6 and G7-7 together.

Codex stopped at this gate at the owner's request and handed off round 3. Read `handoff.md` first.

## Next actions

1. Reproduce and address the findings in `docs/reviews/G7-5-v1.1-r2-3c23e3901d8a.md`. Start with G7-5-03, the clipped workout action at large text sizes.
2. Test the fixes and verify the E2E and sync cases still outstanding in the report. Submit G7-5 v1.2 for round 3, the final round of this cycle, covering G7-5 through G7-7 together.
3. Record the owner's iPhone and sign-in results in `docs/qa/phan-7.md` when they come, then close F-006 and milestone 7. R4 and R5 must pass before the first real workout under CR-02 v1.4.
