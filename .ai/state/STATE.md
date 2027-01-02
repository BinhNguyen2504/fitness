# STATE

Overwrite this file, do not append. At most 60 lines.

- **Phase:** 5 (implementation, G7)
- **Milestone:** 7 (G7-7, installation from the production address). Milestone 6 is closed in `docs/05-release/milestone-6.md`.
- **Active task:** F-006 (G7-7). The owner allowed the first connected release on 2027-01-02 (`docs/APPROVALS.md`). `app/vercel.json` builds the connected app. The build ends with `app/tools/wait-ci.mjs`, which holds the address until `release-check` passes (measured at `c6728c6`). Vercel's own Deployment Checks do not hold the `*.vercel.app` address.
- **Blockers:** the owner must sign in on the production address and test on a real iPhone (R4, R5, NT-23, S03-24, S12-10). Expert assessment O-03 is pending. Use the Vercel connector labelled “fitness and finance”.
- **Last CI status:** green at `df33d32`, the first connected release, live on the production address. Milestone 6 smoke was green at `0dda5b2`.
- **CI fix attempts:** 0 outstanding. The workflow validation failure at `b917830` was resolved in one follow-up.

Turn and version: `docs/WORKFLOW.json`. G7-4 v1.7 is approved, the next gate is G7-5 and the turn is the developer's.

Codex Cloud handed off to Claude Code at the owner's request. `handoff.md` is older than this file.

G7-5, G7-6 and G7-7 are built in order and handed over together in one review cycle (owner's decision of 2026-12-30, `docs/HANDOFF.md`).

## Next actions

1. Check the production address after each release. Results: `docs/qa/phan-7.md`. Then wait for the owner's sign-in and iPhone results.
2. Record the production test results in `docs/qa/phan-7.md` and close F-006 and milestone 7 once the criteria pass.
3. Open question to the owner (2027-01-02): they want other people to use the app too. Accounts made by hand, or sign-up in the app. Either needs a change request, because YC-34 and D01 section 7 say one person.
4. Hand over G7-5 to G7-7 together after G7-7 is built. Stop at the end of G7.
