# STATE

Overwrite this file, do not append. At most 60 lines.

- **Phase:** 5 (implementation, G7)
- **Milestone:** 7 (G7-7, installation from the production address). Milestone 6 is closed in `docs/05-release/milestone-6.md`.
- **Active task:** none. F-006 (G7-7) is blocked on the real release and iPhone verification. The release check, precache fix, and runbook are ready in the repo.
- **Blockers:** authenticated project access is unavailable in this Cloud session. On 2027-01-01 the owner authorized access and running `photos.sql` if the photo bucket is missing. Real iPhone results R4, R5, NT-23 and expert assessment O-03 are pending.
- **Last CI status:** `b917830` failed workflow validation because `cancelled()` was used in an `env` expression. Moved the guard into a step condition. The milestone 6 smoke suite was green at `0dda5b2`.
- **CI fix attempts:** 1 for workflow validation

Turn and version: `docs/WORKFLOW.json`. G7-4 v1.7 is approved, the next gate is G7-5 and the turn is the developer's.

The remote accepted `ai claim F-006` from Codex Cloud. The ref `refs/claims/F-013` on the remote is an old leftover and unrelated to F-006.

G7-5, G7-6 and G7-7 are built in order and handed over together in one review cycle (owner's decision of 2026-12-30, `docs/HANDOFF.md`).

## Next 3 actions

1. Reclaim F-006 when authenticated access is available. In `docs/05-release/vercel.md`, verify the real bucket, both production variables, and `release-check` on the address the owner will use. Confirm the first connected release with the owner before switching `app/vercel.json`.
2. Record the production test results in `docs/qa/phan-7.md` and close F-006 and milestone 7 once the criteria pass.
3. Hand over G7-5 to G7-7 together after G7-7 is built. Stop at the end of G7.
