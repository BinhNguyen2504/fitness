---
name: next
description: Picks the next ready task from the backlog and takes it through code, simple unit tests, commit, push and green CI. Use when the owner says "next", "continue" or "tiếp tục", or when a task is finished during phase 5.
---

<!-- GENERATED - edit .ai/ instead, then run: node .ai/core/scripts/ai.mjs sync -->

# Next task

1. If the last run on `main` is red, that is the task: `node .ai/core/scripts/ai.mjs ci logs`.
2. Read `.ai/state/STATE.md`. If a task is `doing` and `ai claim <task>` succeeds, finish it first. If another copy holds it, leave it alone.
3. In phases 0 to 4 and 6 to 8, continue with the next open step of the phase's workflow file. The steps below are for phase 5.
4. Check that the milestone is in `gates.milestones`. If not, use `gate`.
5. Take the first `todo` task whose dependencies are `done` and that `ai claim <task>` gives you. Tell the owner in one line what you start.
6. Work through "For each task" in `.ai/core/workflow/05-implementation.md`.
7. After the push, follow CI until it is green. With `github_actions: build` there is nothing to wait for. Then continue with the next task without asking, through all approved milestones and the milestone close, until phase 7 hands the product over. Do not stop to report or to ask for a test.

**Blocked?** Set the task to `blocked` with the reason, add it to `STATE.md`, take the next independent task. Tell the owner only if nothing else is ready or the blocker needs them.
