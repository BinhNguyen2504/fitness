# Backlog

Status: `todo`, `doing`, `done`, `blocked`. One task is one commit. Before you start one: `ai claim <ID>`.
Milestone: the number, `v1` for the owner's remarks in phase 7, or the change request (`CR-001`).

| ID | Milestone | Task | Stories | Size | Depends on | Status |
|----|-----------|------|---------|------|------------|--------|
| F-001 | 4 | Finish G7-4: fix G7-4-13 and G7-4-14, new review cycle | YC-05, YC-19, YC-20 | M | - | done |
| F-002 | 4 | Replace two fixed sleeps in app/test/phan-4.mjs; then decide whether e2e_paths can hold app/test | - | S | F-001 | done |
| F-003 | 4 | Add Playwright to app/package.json with a fixed version; try E2E once by hand on GitHub | - | S | F-001 | done |
| F-007 | 5 | Fix G7-4-16 (late restore in S10 skips `holds` in `put`, `app/src/store.ts`) and G7-4-17 (false conflict when storage hangs twice), with browser cases from `docs/reviews/G7-4-v1.7-r2-c5f1083f2560.md`. Before any sync code | YC-05, YC-11 | M | F-001 | done |
| F-008 | 5 | B02 opened from S10: space between "Xóa hiệp này" and "Xong" (now 0 px) | YC-11 | S | F-001 | done |
| F-004 | 5 | G7-5a sign in, sign in again, sign out. Auth behavior covered with a fake service. Sync-dependent S11 cases continue in F-009 and F-010, backed-up sign-out in F-011 | YC-31, YC-34 | M | F-007 | done |
| F-009 | 5 | G7-5b send, pull, retry and epochs as in D06A 4 to 4.3, with two browser profiles against local Postgres. Review `app/supabase/schema.sql` | YC-25, YC-31 | L | F-004 | done |
| F-010 | 5 | G7-5c two devices: H01 and the remaining cases of S01, S02, S03, S06 to S10 in D06B 3, row 5 | YC-01, YC-03, YC-11, YC-21 to YC-25, YC-29, YC-31 to YC-33 | L | F-009 | done |
| F-011 | 5 | G7-5d backup, restore and storage state in S12: S12-3 to S12-9, S12-11 | YC-25, YC-34 | M | F-009 | done |
| F-014 | 5 | G7-5e photos of own exercises: private bucket in a new `app/supabase/photos.sql`, upload before the document, download on the other device. Running it on the real project needs the owner | YC-31, YC-32 | M | F-009 | done |
| F-012 | 5 | G7-5 close: `docs/qa/phan-5.md` with all 34 cases, `test/fuzz.mjs`, milestone 5. No `submit`: G7-5 to G7-7 are handed over together | all of part 5 | S | F-008, F-010, F-011, F-014 | done |
| F-005 | 6 | G7-6 all 3D models of Upper 1, body style of CR-03, G7-2-08 and G7-2-09 | YC-14 to YC-16 | L | F-012 | done |
| F-015 | 6 | Forearm keeps its thickness when it twists, and the pulling forearm of Archer stays out of the chest | CR-03 point 2 | M | F-005 | done |
| F-016 | 6 | Skill `build-exercise-3d` and the tools in `app/tools/pose`, asked for by the owner on 2027-01-01 | reuse for new exercises | S | F-005 | done |
| F-006 | 7 | G7-7 install from the real address; Vercel deploys only after green CI. Repo work ready. Await Supabase and Vercel configuration, first release approval, and iPhone results | YC-13 | M | F-005 | doing |
| F-017 | CR-04 | Direction A on all screens, with the results chart per exercise. Approved by the owner on 2027-01-02 | YC-02, YC-04, YC-13, YC-19, YC-20, LS-06 | L | F-006 handover| done |
| F-018 | CR-04 | Library with shelves per muscle group, body pictures as filters | YC-04, YC-17 | M | F-017| done |
| F-019 | CR-04 | S08 celebrates a finished workout, honest when stopped early. Includes review point G7-5-01 | YC-19, YC-20 | M | F-017| done |
| F-020 | CR-04 | Motion for screen changes and button taps, off with reduced motion, no effect on the 1 s guard | QC-01, QC-11 | S | F-017| done |
| F-021 | CR-05 | Vietnamese and English, chosen in S12 and S11, and one consistent exercise name per language | new requirement | L | F-017 | done |
| F-022 | 7 | S03 keeps its main button reachable with large text, also for timed exercises and in landscape (G7-5-03) | QC-11 | S | F-021 | todo |
| F-023 | 7 | A group name typed by the user is never translated, sample names still are (G7-5-04) | YC-35 | S | F-021 | todo |
| F-024 | 7 | S04 chart draws all values on one scale from 0, and day labels do not overlap (G7-5-05) | LS-06 | S | F-021 | todo |
| F-025 | 7 | S08 counts the week of the session, not of today (G7-5-06) | YC-20 | S | F-021 | todo |
| F-026 | 7 | S01 shows the week as soon as there is a plan (G7-5-07), and "Tiếng Việt" fits on one line in S11 | YC-02 | S | F-021 | todo |
