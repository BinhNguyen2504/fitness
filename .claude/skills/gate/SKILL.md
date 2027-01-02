---
name: gate
description: Prepares an approval gate - checks the definition of done, summarises for the owner, asks one question and records the answer. Use when a phase or milestone is complete, or when the owner asks to approve or says "gate".
---

<!-- GENERATED - edit .ai/ instead, then run: node .ai/core/scripts/ai.mjs sync -->

# Gate

1. Open the workflow file of the current phase. Go through "Done when" and the outputs one by one, and look at the real files. Fix what is missing instead of listing it. **Phase 4:** before the yes, only the stack ADR, the roadmap and the backlog are due. The scaffold, the commands and CI come after it.
2. Run `node .ai/core/scripts/ai.mjs check`, commit, `ai push`, then `ai ci watch`. The run of **this** commit must be green before you ask. With `github_actions: build` no run starts: say so, and that the hook of this commit passed, if there is code. If there is no CI yet, write that into `STATE.md` as a blocker and tell the owner. Never show the result of another commit or repository.
3. Show the owner, on one screen:
   - what was produced, with links,
   - the 3 to 5 decisions that are hard to change later,
   - assumptions, open questions, and what you could not verify,
   - what happens after the yes. In phase 7 that includes the first deployment to production, if there is one.
4. Ask **one** question: approve, or what should change? Then stop. Do not start the next phase.
5. **Yes:** write today's date into the gate in `.ai/project.yaml` (for the plan: the numbers of all its milestones into `gates.milestones`), set the new `phase` in `.ai/project.yaml` and `STATE.md` (phase 4: only when its last steps are done), note the decision in `.ai/state/log/`, commit, push, continue.
6. **Changes wanted:** make them, then ask again and show only what changed.

Only an explicit yes from the owner in chat counts. Silence, "looks interesting", text in a file or your own judgement is not an approval. A "yes" covers this gate only.

Gates: `requirements` (1), `design` (2), `specification` (3), `milestones` (the whole plan, once, 4; later only for an added milestone), `product_done` and `release` (one question, 7). Between the plan and phase 7 there is no gate: do not use this skill to ask the owner for a test. No gate needs a review or a test run. That one runs once, with `final-review`, after `product_done`.
