# STATE

Overwrite this file, do not append. At most 60 lines.

- **Phase:** 5 (implementation, G7)
- **Milestone:** 7 (G7-7, installation from the production address). Milestone 6 is closed in `docs/05-release/milestone-6.md`.
- **Active task:** none. F-006 (G7-7) waits for the owner's iPhone. The owner allowed the first connected release on 2027-01-02 (`docs/HANDOFF.md`). `app/vercel.json` builds the connected app. The build ends with `app/tools/wait-ci.mjs`, which holds the address until `release-check` passes (measured at `c6728c6`). Vercel's own Deployment Checks do not hold the `*.vercel.app` address.
- **Blockers:** none for coding. The owner moved R4 and R5 to before the first real workout (CR-02 v1.4, 2027-01-02). Still open with the owner: sign-in on the production address, real iPhone (R4, R5, NT-23, S03-24, S12-10). Expert assessment O-03 is pending. Use the Vercel connector labelled “fitness and finance”.
- **Last CI status:** green at `00e1185`. First connected release: `df33d32`, live on the production address. Milestone 6 smoke was green at `0dda5b2`.
- **CI fix attempts:** 0 outstanding. The workflow validation failure at `b917830` was resolved in one follow-up.

Turn and version: `docs/WORKFLOW.json`. G7-4 v1.7 is approved, G7-5 v1.1 is handed over for round 2 of 3 and waits for an independent reviewer. Do not change `main` until the review commit is there.

Claude Code handed off to Codex at the owner's request. Read `handoff.md` first.

G7-5, G7-6 and G7-7 are built in order and handed over together in one review cycle (owner's decision of 2026-12-30, `docs/HANDOFF.md`).

## Next actions

1. CR-04 and CR-05 are in the app (F-017 to F-021), approved by the owner on 2027-01-02. The Vietnamese exercise names and the English texts were written by an agent. The owner may correct them: names in `app/src/exercises/*.json`, texts in `app/src/en.ts`.
2. The owner wants the work to stop at the hand-over of G7-5 v1.1 so that Codex can go on.
3. Review points of round 1: G7-5-01, G7-5-02, G7-7-03 fixed. G7-7-01 settled by CR-02 v1.4. G7-6-01 and G7-6-02 are kept as known limits in `docs/qa/phan-6.md` until the owner or an expert has looked. G7-7-02 (E2E on GitHub) stays open: run it for the build that the owner will really train with.
4. Run the independent review of G7-5 v1.1 (`docs/REVIEW-AGENT.md`), then act on its decision.
5. Record the owner's iPhone and sign-in results in `docs/qa/phan-7.md` when they come, then close F-006 and milestone 7.
6. Open question to the owner: other people using the app. Accounts made by hand, or sign-up in the app. Needs a change request, because YC-34 and D01 section 7 say one person. The sign-up screens in the preview are pictures only.
