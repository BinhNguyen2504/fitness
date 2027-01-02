# Phase 5: Implementation

Build the milestone task by task, so that the owner can soon judge how the product feels. **Skills:** `next`, `write-unit-tests`, `write-e2e-tests`. **Agent:** `developer`.

**Entry:** the milestone's number is in `gates.milestones`.

**Build first, prove later.** Screens and flows still change. Until the owner says that the product is done (`gates.product_done`):

| | Write with the feature | Run |
|---|---|---|
| Simple unit tests of the feature | yes | yes, only those |
| E2E specs | yes, and keep them up to date | no, phase 7 |
| Criteria for the final review | yes, and keep them up to date | no, phase 7 |
| All unit tests, coverage, a review by another agent | - | no, phase 7 |

## For each task

1. Take the first `todo` task whose dependencies are done: `ai claim <task>`. It sets the task to `doing` and reserves it, so that no other copy of the project starts it. If another copy holds it, take the next task. Write it into `STATE.md`.
2. Read its stories and specs, and the code it touches. If the spec is wrong or silent, fix the spec first. If the fix changes scope, use the `change` skill.
3. Build it, with a few simple unit tests for its rules and its saved data. Build failed writes, repeated taps and undo as the spec says: what waits is the proof, not the care. Use only components and tokens from the design system. Set the test IDs from the screen spec.
4. Run it and look at it, once, in a browser, simulator or emulator. Put the screen next to the same screen of `docs/02-design/prototype/`: the owner approved that one.
5. **Write what phase 7 will run,** in the same commit: the E2E spec of a critical journey, and the criteria of this feature in `docs/05-release/review-criteria.md` with `.ai/core/templates/review-criteria.md`. Changed or removed something? Change or remove its specs and criteria too. Do not run them: `ai check` verifies the test IDs.
6. **Leave a record.** The final review knows only the files: the spec describes what was built, a change of an approved screen or flow has its change request, a decision is in `.ai/state/decisions/`, and a known problem or a case that you did not try is in `STATE.md` or the milestone file.
7. Set the task to `done`, update `STATE.md`, commit, `ai push`, follow CI. The push also ends the reservation.

The product holds only made-up data until phase 7 is over. Tell the owner so whenever you ask them to try it.

**Outputs:** code, simple unit tests, E2E specs and review criteria that have not run yet, updated documents and state files

**Done when:** all tasks of the milestone are `done` and the last run is green.

**Gate:** none. Do not ask the owner to test.
