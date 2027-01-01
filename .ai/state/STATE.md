# STATE

Overwrite this file, do not append. At most 60 lines.

- **Phase:** 5 (implementation, G7)
- **Milestone:** 5 (G7-5 sync and backup), started. Milestone 4 is closed: `docs/05-release/milestone-4.md`
- **Active task:** none. Next is F-009
- **Blockers:** none for local F-009 work. Open for the owner: real iPhone results R4, R5, NT-23 and the assessment O-03
- **Last CI status:** green at `651593d` (F-008)
- **CI fix attempts:** 0

Turn and version: `docs/WORKFLOW.json`. G7-4 v1.7 is approved, the next gate is G7-5 and the turn is the developer's.

The owner stopped Claude Code after milestone 4 on 2027-01-01 and continues with Codex. Only one developer at a time.

G7-5, G7-6 and G7-7 are built in order and handed over together in one review cycle (owner's decision of 2026-12-30, `docs/HANDOFF.md`).

## Next 3 actions

1. F-009: sync, including schema review. Check the epoch and acknowledgement behavior against local Postgres.
2. F-010: run two-device sync scenarios, including the late S10 restore after a second finish.
3. F-011: backup and restore, including backup coverage of sign-out blockers.
