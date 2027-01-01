# Lessons learned in this project

The `retro` skill adds one entry per lesson. A lesson without a file that enforces it is not finished.

<!--
### 1. Short title
- **Problem:**
- **Evidence:** commit, file or CI run
- **Root cause:**
- **Enforced by:** `local/instructions.md`
-->

### 1. Merge defects come in families: test random sequences, not only the reported case
- **Problem:** G7-4 needed eight review rounds. Most fixes closed the reported sequence, and the next review found a neighbour of it.
- **Evidence:** `docs/reviews/G7-4-v1.0-r1-f72850bec07e.md` to `docs/reviews/G7-4-v1.6-r1-c908fa6259ad.md`; commits `c908fa6`, `c5f1083`. G7-4-15 passed 4,000 random rule tests, because they did not take the path that the app takes when storage is full.
- **Root cause:** there was no single condition for a safe merge, and the tests repeated known sequences or modelled the app instead of running it.
- **Enforced by:** `app/test/fuzz.mjs` (random actions in the real app and the real IndexedDB), the random tests in `app/test/rules.test.ts` in CI, and the rule in `.ai/local/instructions.md`

### 2. Sync faults come from an answer that arrives after the data has changed
- **Problem:** the reviews of F-009 to F-014 found about ten serious faults that the acceptance cases did not show. Most had one shape: an answer of the server, of a dialog or of storage was applied to data that had changed since the question.
- **Evidence:** `.ai/state/log/2027-01-01.md`, entries F-009, F-010, F-011 and F-014; commits `726892b`, `b0bba29`
- **Root cause:** the cases of the specification describe complete exchanges. None says what happens when a second window, a lost reply or full storage falls between question and answer.
- **Enforced by:** the lost-reply, two-window and full-storage cases in `app/test/sync.mjs` and `app/test/phan-5.mjs`, in `commands.e2e_web`. Each write states the version it was based on, checked inside its transaction.

### 3. A 3D move is wrong between its keys, and a check of joints does not see the skin
- **Problem:** every key of a move looked right, but legs went through the bar, hands through each other and the skin of the forearm flipped within one frame. A reviewer or a closer look found each of them, not the first tests.
- **Evidence:** `.ai/state/log/2027-01-01.md`, entries F-005, F-015 and F-016; `docs/qa/phan-6.md`, table of fixes
- **Root cause:** the first tests measured joints at the keys. The faults sat between keys, and some only in the skin.
- **Enforced by:** `app/tools/pose/check.mjs` (steps of at most 1 cm, skin and equipment), the `G7-6:` tests in `app/test/body.test.ts` and `app/test/tools.test.ts`, the skill `build-exercise-3d` and the rule in `.ai/local/instructions.md`
