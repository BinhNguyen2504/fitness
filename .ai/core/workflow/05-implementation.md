# Phase 5: Implementation

Build the milestone task by task. **Skills:** `next`, `write-unit-tests`, `review-code-changes`. **Agents:** `developer`, `reviewer`.

**Entry:** the milestone's number is in `gates.milestones`.

## For each task

1. Take the first `todo` task whose dependencies are done: `ai claim <task>`. It sets the task to `doing` and reserves it, so that no other copy of the project starts it. If another copy holds it, take the next task. Write it into `STATE.md`.
2. Read its stories and specs, and the code it touches. If the spec is wrong or silent, fix the spec first. If the fix changes scope, use the `change` skill.
3. Write the unit tests together with the code. Use only components and tokens from the design system. Set the test IDs from the screen spec.
4. If you change an existing screen, update its E2E specs in the same commit.
5. Run it and look at it. A user interface is checked in a browser, simulator or emulator, not only by tests. Put the screen next to the same screen of `docs/02-design/prototype/`: the owner approved that one.
6. Review with `review-code-changes` through the `reviewer` agent: **one pass and one recheck**. If a serious problem is still open after the recheck, the spec is unclear: correct the spec, choose the solution that loses no data, note the decision in `.ai/state/decisions/`, and build that. If that is not possible, set the task to `blocked` and take the next independent one.
7. Set the task to `done`, update `STATE.md`, commit, `ai push`, follow CI. The push also ends the reservation.

Do not run the full suite or E2E here. See `.ai/core/workflow/test-policy.md`.

**Outputs:** code, unit tests, updated state files

**Done when:** all tasks of the milestone are `done` and the last run is green.

**Gate:** none. Do not ask the owner to test. Do steps 1 and 2 of `06-milestone-close.md` before you push `phase: 6`: that push makes CI check coverage and run the smoke suite.
