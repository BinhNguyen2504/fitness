# STATE

Overwrite this file, do not append. At most 60 lines.

- **Phase:** 5 (implementation, G7)
- **Milestone:** 7 (G7-7, installation from the production address). Milestone 6 is closed in `docs/05-release/milestone-6.md`.
- **Active task:** none. F-006 is next.
- **Blockers:** none for local work. Open for the owner: real iPhone results R4, R5, NT-23 and the assessment O-03
- **Last CI status:** green at `0dda5b2`, including the milestone 6 smoke suite
- **CI fix attempts:** 0

Turn and version: `docs/WORKFLOW.json`. G7-4 v1.7 is approved, the next gate is G7-5 and the turn is the developer's.

Only one developer at a time: the remote refuses `ai claim`, so copies cannot see each other. The ref `refs/claims/F-013` on the remote is an old leftover of Codex and means nothing.

G7-5, G7-6 and G7-7 are built in order and handed over together in one review cycle (owner's decision of 2026-12-30, `docs/HANDOFF.md`).

## Next 3 actions

1. Claim F-006 and finish the code and release instructions. GitHub identifies the Vercel project and links to the public trial at `https://fitness-nine-pink.vercel.app`.
2. Verify the real Supabase and Vercel configuration with the owner. `photos.sql` and the first production publish require their permission.
3. Hand over G7-5 to G7-7 together after G7-7 is built.
