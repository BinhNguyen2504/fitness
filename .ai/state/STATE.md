# STATE

Overwrite this file, do not append. At most 60 lines.

- **Phase:** 5 (implementation, G7)
- **Milestone:** 7 (G7-7, installation from the production address). Milestone 6 is closed in `docs/05-release/milestone-6.md`.
- **Active task:** F-006 (G7-7). The owner allowed the first connected release on 2027-01-02, once the release check is measured to hold the address (`docs/APPROVALS.md`).
- **Blockers:** Supabase is ready (2027-01-02: one confirmed user, registration off, photo bucket). The Vercel connector labelled “fitness and finance” reaches the project `fitness`. Both variables are set for Production. Deployment Checks do not hold the address yet (measured at `ba95359`), and the connector has no tool for them, so the owner must add `release-check` in the Vercel settings. Real iPhone results R4, R5, NT-23 and expert assessment O-03 are pending.
- **Last CI status:** green at `ba95359`. The `check` and `release-check` jobs passed. Milestone 6 smoke was green at `0dda5b2`.
- **CI fix attempts:** 0 outstanding. The workflow validation failure at `b917830` was resolved in one follow-up.

Turn and version: `docs/WORKFLOW.json`. G7-4 v1.7 is approved, the next gate is G7-5 and the turn is the developer's.

Codex Cloud handed off to Claude Code at the owner's request. F-006 is `blocked` and its remote claim was released. See `handoff.md` for the exact next step.

G7-5, G7-6 and G7-7 are built in order and handed over together in one review cycle (owner's decision of 2026-12-30, `docs/HANDOFF.md`).

## Next actions

1. Claim F-006 once the owner has answered. `photos.sql` ran on 2027-01-01 with the owner's yes. Once the owner has added the check, push and measure that the address stays on the old build until `release-check` is green, as in `docs/05-release/vercel.md`. Results so far: `docs/qa/phan-7.md`. Confirm the first connected release with the owner before switching `app/vercel.json`.
2. Record the production test results in `docs/qa/phan-7.md` and close F-006 and milestone 7 once the criteria pass.
3. Open question to the owner (2027-01-02): they want other people to use the app too. Accounts made by hand, or sign-up in the app. Either needs a change request, because YC-34 and D01 section 7 say one person.
4. Hand over G7-5 to G7-7 together after G7-7 is built. Stop at the end of G7.
