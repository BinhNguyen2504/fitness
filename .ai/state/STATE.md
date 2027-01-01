# STATE

Overwrite this file, do not append. At most 60 lines.

- **Phase:** 5 (implementation, G7)
- **Milestone:** 6 (G7-6, 3D of Upper 1). Milestone 5 is closed: `docs/05-release/milestone-5.md`
- **Active task:** F-015
- **Blockers:** none for local work. Open for the owner: real iPhone results R4, R5, NT-23 and the assessment O-03
- **Last CI status:** green at `934c644`
- **CI fix attempts:** 0

Turn and version: `docs/WORKFLOW.json`. G7-4 v1.7 is approved, the next gate is G7-5 and the turn is the developer's.

Codex did F-007, F-008 and F-004, then ran out of credit during F-009. The owner handed development back to Claude Code on 2027-01-01 and asked to redo F-009. Only one developer at a time: the remote refuses `ai claim`, so copies cannot see each other. The ref `refs/claims/F-013` on the remote is a leftover of Codex and means nothing.

G7-5, G7-6 and G7-7 are built in order and handed over together in one review cycle (owner's decision of 2026-12-30, `docs/HANDOFF.md`).

## Next 3 actions

1. F-015 (forearm skin and Archer), F-016 (the skill for new 3D exercises, asked for by the owner), then close milestone 6.
2. F-006 (G7-7). The real Supabase project matches `schema.sql` (read on 2027-01-01) and has no data. `photos.sql`, the Vercel settings and production need the owner. The Vercel connector does not show the project of this app.
3. Hand over G7-5 to G7-7 together. No `submit` before G7-7 is built.
