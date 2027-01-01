# STATE

Overwrite this file, do not append. At most 60 lines.

- **Phase:** 5 (implementation, G7)
- **Milestone:** 4 (G7-4 history and progress)
- **Active task:** F-001. The owner opened cycle 3 of G7-4 on 2027-01-01, at most 3 review rounds. G7-4-13 (P1) and G7-4-14 (P2) are fixed in v1.6, which waits for round 1
- **Blockers:** none for F-001. Open for the owner: real iPhone results R4, R5, NT-23 and the assessment O-03
- **Last CI status:** green at `9364406`
- **CI fix attempts:** 0

Turn and version: `docs/WORKFLOW.json`. Findings: `docs/reviews/G7-4-v1.5-r3-b624e4a49a3d.md`. Owner's decision: top of `docs/HANDOFF.md`.

The owner's condition for G7-4-13: fix the root cause. If a merge is not safe, block it and keep the data. No patches per case.

How it was done: `.ai/state/decisions/2027-01-01-g7-4-merge-gate.md`. Results: `docs/qa/phan-4.md`.

## Next 3 actions

1. Run a new independent review agent on the handover commit (`docs/REVIEW-AGENT.md`). Do not change `main` while it works.
2. If it asks for changes: reproduce, fix, hand over as round 2 with a new agent. NEED_OWNER: stop and ask.
3. After approval of G7-4: close milestone 4, then F-002, F-003 and G7-5.
