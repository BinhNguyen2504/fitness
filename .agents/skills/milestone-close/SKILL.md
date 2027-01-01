---
name: milestone-close
description: Closes a milestone with full unit tests, coverage, E2E specs, a smoke run, a self-test, a comparison with the prototype, screenshots and a retrospective, then goes on with the next milestone. Use when all tasks of the current milestone are done, or the owner says "close the milestone".
---

<!-- GENERATED - edit .ai/ instead, then run: node .ai/core/scripts/ai.mjs sync -->

# Close a milestone

Follow `.ai/core/workflow/06-milestone-close.md` in this order:

1. All tasks of the milestone are `done`, and the last run is green.
2. `node .ai/core/scripts/ai.mjs run coverage`. It fails below `coverage_targets`. Add missing tests for rules and services, not for layout. Never lower a target or shorten `coverage_paths` to pass.
3. `write-e2e-tests` for the critical journeys of this milestone. Web: put the most important one into the smoke selection and run only that: `node .ai/core/scripts/ai.mjs test e2e --smoke`.
4. iOS code: start the macOS build by hand and follow it. Without a build, record a blocker.
5. Test the milestone yourself as the user would, criterion by criterion, and the critical journeys of earlier milestones. Fix what fails. The owner tests once, in phase 7.
6. Compare each screen of the milestone with the approved prototype, side by side, and fix the differences. Then save 3 to 6 screenshots in `docs/05-release/screens/`.
7. `retro`.
8. Write `docs/05-release/milestone-<n>.md` from `.ai/core/templates/milestone.md`.
9. Refine the tasks of the next milestone.
10. Show the owner the screenshots in the chat with one or two lines. No answer is needed, so do not ask and do not wait.
11. Continue with the next milestone without asking if its number is in `gates.milestones`. If it is not, use `gate`. After the last milestone, go to phase 7.

Do not mark a story as finished if one of its criteria fails. List it under known gaps.
