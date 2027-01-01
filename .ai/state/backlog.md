# Backlog

Status: `todo`, `doing`, `done`, `blocked`. One task is one commit. Before you start one: `ai claim <ID>`.
Milestone: the number, `v1` for the owner's remarks in phase 7, or the change request (`CR-001`).

| ID | Milestone | Task | Stories | Size | Depends on | Status |
|----|-----------|------|---------|------|------------|--------|
| F-001 | 4 | Finish G7-4: fix G7-4-13 and G7-4-14, new review cycle | YC-05, YC-19, YC-20 | M | - | done |
| F-002 | 4 | Replace two fixed sleeps in app/test/phan-4.mjs; then decide whether e2e_paths can hold app/test | - | S | F-001 | done |
| F-003 | 4 | Add Playwright to app/package.json with a fixed version; try E2E once by hand on GitHub | - | S | F-001 | doing |
| F-004 | 5 | G7-5 sync and backup | YC-01, YC-21 to YC-25 | L | F-001 | todo |
| F-005 | 6 | G7-6 all 3D models of Upper 1 | YC-14 to YC-16 | L | F-004 | todo |
| F-006 | 7 | G7-7 install from the real address; Vercel deploys only after green CI | YC-13 | M | F-005 | todo |
