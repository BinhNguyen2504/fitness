# STATE

Overwrite this file, do not append. At most 60 lines.

- **Phase:** 5 (implementation, G7)
- **Milestone:** 6 (G7-6, 3D of Upper 1). All tasks are done, but it is **not closed**. Milestone 5 is closed: `docs/05-release/milestone-5.md`
- **Active task:** none. Development was handed over to Codex on 2027-01-01, see `handoff.md`
- **Blockers:** none for local work. Open for the owner: real iPhone results R4, R5, NT-23 and the assessment O-03
- **Last CI status:** green at `b6f62e8`. Check the run of the handoff commit
- **CI fix attempts:** 0

Turn and version: `docs/WORKFLOW.json`. G7-4 v1.7 is approved, the next gate is G7-5 and the turn is the developer's.

Only one developer at a time: the remote refuses `ai claim`, so copies cannot see each other. The ref `refs/claims/F-013` on the remote is an old leftover of Codex and means nothing.

G7-5, G7-6 and G7-7 are built in order and handed over together in one review cycle (owner's decision of 2026-12-30, `docs/HANDOFF.md`).

## Next 3 actions

1. Close milestone 6. The remaining steps are in `handoff.md`.
2. F-006 (G7-7). The real Supabase project matches `schema.sql` (read on 2027-01-01) and has no data. `photos.sql`, the Vercel settings and production need the owner. The Vercel connector did not show the project of this app.
3. Hand over G7-5 to G7-7 together. No `submit` before G7-7 is built.
