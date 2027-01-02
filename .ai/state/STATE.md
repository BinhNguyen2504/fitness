# STATE

Overwrite this file, do not append. At most 60 lines.

- **Phase:** 5 (implementation, G7)
- **Milestone:** 7 (G7-7, installation from the production address). Milestone 6 is closed in `docs/05-release/milestone-6.md`.
- **Active task:** F-006 (G7-7). The owner allowed the first connected release on 2027-01-02 (`docs/HANDOFF.md`). `app/vercel.json` builds the connected app. The build ends with `app/tools/wait-ci.mjs`, which holds the address until `release-check` passes (measured at `c6728c6`). Vercel's own Deployment Checks do not hold the `*.vercel.app` address.
- **Blockers:** the independent review of G7-5 v1.0 (G7-5 to G7-7, round 1) ended with NEED_OWNER: no P0 to P2 defect, but CR-02 v1.3 requires R4 and R5 on a real iPhone within G7-7. The owner must sign in on the production address and test on a real iPhone (R4, R5, NT-23, S03-24, S12-10). Expert assessment O-03 is pending. Use the Vercel connector labelled “fitness and finance”.
- **Last CI status:** green at `6687a66`. First connected release: `df33d32`, live on the production address. Milestone 6 smoke was green at `0dda5b2`.
- **CI fix attempts:** 0 outstanding. The workflow validation failure at `b917830` was resolved in one follow-up.

Turn and version: `docs/WORKFLOW.json`. G7-4 v1.7 is approved, G7-5 v1.0 waits for the owner. No product work and no hand-over until they decide.

Codex Cloud handed off to Claude Code at the owner's request. `handoff.md` is older than this file.

G7-5, G7-6 and G7-7 are built in order and handed over together in one review cycle (owner's decision of 2026-12-30, `docs/HANDOFF.md`).

## Next actions

1. Owner decides on `docs/reviews/G7-5-v1.0-r1-371a4c5b9da8.md`: test R4 and R5 on the iPhone and hand over again (recommended), or change the CR-02 deadline in clear words, still before the first real workout. Before the next hand-over, go through the six P3 points of the report. If `app/` stays the same, round 2 covers only the additions.
2. The owner has no time to test now (2027-01-02) and asked to go on. Record their iPhone and sign-in results in `docs/qa/phan-7.md` when they come, then close F-006 and milestone 7.
3. Open question to the owner (2027-01-02): they want other people to use the app too. Accounts made by hand, or sign-up in the app. Either needs a change request, because YC-34 and D01 section 7 say one person.
4. Owner's request of 2027-01-02: the UI is too minimal, study training apps on the market and improve UI/UX. That is F-017 and CR-04. Two directions were shown to the owner as screenshots: A, one colour per session (recommended), and B, grey with one violet accent. Waiting for their choice, and for a yes to a results chart per exercise (LS-06 is marked for later). Nothing of it is in the repository yet.
