## Fitness: owner's rules

Where these rules differ from the ones above, these win. Sources: `docs/APPROVALS.md`, `docs/COLLABORATION.md`, `docs/changes/CR-06-trai-nghiem-truoc.md`.

**Read at session start, after `STATE.md`:** `docs/WORKFLOW.json` through `python3 docs/tools/workflow.py status`, then the top section of `docs/HANDOFF.md`. Documents and versions: `docs/README.md`.

**Experience first (CR-06, 2027-01-02)**
- Until the owner says that the experience is right (`gates.product_done`), build and change the app, and show it. No `submit`, no review, no browser, sync, fuzz or 3D measuring suites. Only lint, types and the simple unit tests of the feature run.
- With each feature write or update its E2E case in `app/test/` and its criteria in `docs/05-release/review-criteria.md`. Never write "passed" for a case that did not run.
- After the yes: run everything, fix, then **one** independent review of the whole product as gate G8, at most 3 rounds. How: `docs/REVIEW-AGENT.md`, skill `independent-review`. It takes the place of `final-review`. The implementer never approves its own work and never suggests a conclusion.
- Only the owner decides: results on a real iPhone, expert assessment, changes to what G1 fixed, costs, accounts and keys, anything that can lose data, the release.
- Every push to `main` changes the app on the production address. Open the changed screen before you push.

**Which file decides**
- `docs/WORKFLOW.json`: gate, version, round and whose turn it is. Only `workflow.py submit` and `decide` change it. It stays at G7-5 v1.1 until `submit G8 v1.0`. Do not start product work while a review runs.
- `docs/APPROVALS.md`: approvals. `gates` in `.ai/project.yaml` only repeats their dates.
- `.ai/state/`: everything else. New notes go there. `docs/HANDOFF.md` gets only what `submit` needs.

**Handover to the final review (exception to the core: two commits, one push)**
1. Commit the content, do not push. 2. Write its full SHA, tests and limits at the top of `docs/HANDOFF.md`, run `workflow.py submit G8 <version>`, commit only HANDOFF and WORKFLOW. 3. `ai push`.
- The review refers to that SHA. Run `git fetch origin main` first: if `main` moved, do not let `ai push` rebase. Update, test again and hand over again.

**Product**
- Approved specifications win. To change one, write `docs/changes/CR-nn`. Never adapt a specification to a defect, never edit a report in `docs/reviews/`.
- The repository is public: examples only, no personal training data.
- Skills `accessibility` and `supabase` come from outside: read their `NGUON.md` first. They do not change the approved design or the real Supabase project.
- Product code is in `app/`. `prototype/` and `spikes/` are evidence, not product.
- Results of each part: `docs/qa/phan-<n>.md`. `docs/05-release/milestone-<n>.md` links to it and shows its screenshots.
- In the quality stage, in `app/`: `node test/fuzz.mjs một 250` and `node test/fuzz.mjs hai 250`, with a new seed as the third argument. They protect how a session is merged and written (`app/src/rules.ts`, `store.ts`, `app.ts`, sync).
- A new or changed 3D move (`app/src/three/moves.js`) goes through the skill `build-exercise-3d`. Measure that one move over the whole cycle with `node tools/pose/check.mjs`, then look at it. Faults sit between the keys.
