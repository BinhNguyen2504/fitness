---
name: change
description: Takes a new feature, change or bug report through impact analysis, updated documents, tasks, code, tests and CI. Use when the owner asks for something that is not in the approved plan, reports a bug, or for any work after v1.
---

<!-- GENERATED - edit .ai/ instead, then run: node .ai/core/scripts/ai.mjs sync -->

# Change

Follow `.ai/core/workflow/change-request.md`.

1. Restate the request in one sentence. For a bug: what happens, what should happen, how to reproduce it.
2. Decide small or full with the definition in the workflow file. When in doubt, full.
3. Run `analyze-change-impact`.
4. Ask the owner only in the cases listed under "When the owner decides".
5. Next number: look at the highest one in `docs/06-changes/`.
6. Update documents, then add tasks to `.ai/state/backlog.md` with the number of the change request.
7. Build each task as in phase 5: specs and review criteria change with it, and do not run before phase 7. A bug fix in a rule starts with a failing unit test.
8. Phase 8: add or change the E2E spec, push, and follow the unit test run and the E2E run until both are green. Update `CHANGELOG.md`.
9. Report in a few lines: what changed, what was checked, what the owner should try.

A question about how something works is not a change. Just answer it.
