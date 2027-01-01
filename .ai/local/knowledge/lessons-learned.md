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
