# Change request

For every request that is not in the approved plan, in any phase, and for all work after v1. Start with the `change` skill.

**Small change:** no new screen, no API or data change, and one task is enough. Do steps 1, 2 and 4 to 6, and keep the analysis to a few lines in the commit body.

## Steps

1. **Understand.** Restate the request in one sentence. Ask only what changes the solution.
2. **Analyse the impact** with `analyze-change-impact`: stories, screens, API, data, tests. For each changed screen **list what it can do today**, so that nothing disappears by accident.
3. **Write it down** in `docs/06-changes/CR-<nnn>-<name>.md` with `.ai/core/templates/change-request.md`.
4. **Update the documents** first: stories, specs, traceability matrix.
5. **Plan and build.** Add tasks to `.ai/state/backlog.md` and work as in phase 5.
6. **Update the E2E specs and the review criteria** of every changed screen in the same commit as the screen. Before `gates.product_done` they are written, not run. In phase 8 also add the E2E spec for the change.
7. **Push and follow CI.** From phase 8 this includes the E2E run.
8. **Record it** in `CHANGELOG.md` from phase 8.

## When the owner decides

- During phases 5 to 7, a change that alters the scope of the current milestone: show the impact and ask whether it goes into this milestone or a later one.
- A change that removes a capability, migrates existing data, or costs money.
- Everything else: continue without asking.
- An improvement that nobody asked for is not built during phases 5 to 7. Note it for the handover in phase 7.

## Done when

- The documents, the code and the tests describe the same behaviour.
- Every capability listed in step 2 still works, or its removal was approved.
- CI is green.
