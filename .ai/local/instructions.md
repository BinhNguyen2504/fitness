## Fitness: owner's rules

Where these rules differ from the ones above, these win. Sources: `docs/APPROVALS.md`, `docs/COLLABORATION.md`.

**Read at session start, after `STATE.md`:** `docs/WORKFLOW.json` through `python3 docs/tools/workflow.py status`, then the top section of `docs/HANDOFF.md`. Documents and versions: `docs/README.md`.

**Who approves (exception to the core)**
- The independent review agent approves parts G7-1 to G7-7 in place of the owner. The implementer never approves its own work and never suggests a conclusion. How to run it: `docs/REVIEW-AGENT.md`, skill `independent-review`. It takes the place of `reviewer` at a handover.
- At most 3 review rounds for a part, then the owner decides.
- Only the owner decides: results on a real iPhone, expert assessment, changes to what G1 fixed, costs, accounts and keys, anything that can lose data, the release.
- G7-5, G7-6 and G7-7 are built in order and reviewed together. Stop at the end of G7. G8 is separate.

**Which file decides**
- `docs/WORKFLOW.json`: gate, version, round and whose turn it is. Only `workflow.py submit` and `decide` change it. Do not start product work when the turn is not yours.
- `docs/APPROVALS.md`: approvals. `gates` in `.ai/project.yaml` only repeats their dates.
- `.ai/state/`: everything else. New notes go there. `docs/HANDOFF.md` gets only what `submit` needs.

**Handover (exception to the core: two commits, one push)**
1. Commit the content, do not push. 2. Write its full SHA, tests and limits at the top of `docs/HANDOFF.md`, run `workflow.py submit <gate> <version>`, commit only HANDOFF and WORKFLOW. 3. `ai push`.
- The review refers to that SHA. Run `git fetch origin main` first: if `main` moved, do not let `ai push` rebase. Update, test again and hand over again.

**Product**
- Approved specifications win. To change one, write `docs/changes/CR-nn`. Never adapt a specification to a defect, never edit a report in `docs/reviews/`.
- The repository is public: examples only, no personal training data.
- Skills `accessibility` and `supabase` come from outside: read their `NGUON.md` first. They do not change the approved design or the real Supabase project.
- Product code is in `app/`. `prototype/` and `spikes/` are evidence, not product.
- Results of each part: `docs/qa/phan-<n>.md`. `docs/05-release/milestone-<n>.md` links to it and shows its screenshots.
- After a change to how a session is merged or written (`app/src/rules.ts`, `store.ts`, `app.ts`, sync): in `app/`, run `node test/fuzz.mjs một 250` and `node test/fuzz.mjs hai 250`. Use a new seed as the third argument.
- A new or changed 3D move (`app/src/three/moves.js`) goes through the skill `build-exercise-3d`. Measure the whole cycle with `node tools/pose/check.mjs`, then look at it. Faults sit between the keys.
