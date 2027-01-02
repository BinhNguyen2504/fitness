---
name: milestone-close
description: Closes a milestone with a look at the running product, a comparison with the prototype, screenshots, complete E2E specs and review criteria that wait for phase 7, and a retrospective, then goes on with the next milestone. Use when all tasks of the current milestone are done, or the owner says "close the milestone".
---

<!-- GENERATED - edit .ai/ instead, then run: node .ai/core/scripts/ai.mjs sync -->

# Close a milestone

Follow `.ai/core/workflow/06-milestone-close.md` in this order:

1. All tasks of the milestone are `done`, and the last run is green.
2. Apps: start the build by hand and follow it. Without a build, record a blocker.
3. Use the product once along the journeys of this milestone. Fix what would disturb the owner.
4. Compare each screen of the milestone with the approved prototype, side by side, and fix the differences. Then save 3 to 6 screenshots in `docs/05-release/screens/`.
5. Complete the E2E specs and `docs/05-release/review-criteria.md` for this milestone. **Do not run them,** no coverage, no review: that waits until the owner says that the product is done.
6. `retro`.
7. Write `docs/05-release/milestone-<n>.md` from `.ai/core/templates/milestone.md`, with everything that nobody has tried or verified yet.
8. Refine the tasks of the next milestone.
9. Show the owner the screenshots in the chat with one or two lines and how to open the product. No answer is needed, so do not ask and do not wait.
10. Continue with the next milestone without asking if its number is in `gates.milestones`. If it is not, use `gate`. After the last milestone, go to phase 7.

Do not mark a story as finished if you saw one of its criteria fail. List it under known problems.
