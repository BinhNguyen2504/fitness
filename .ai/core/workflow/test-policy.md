# Test policy

Fast feedback per task, complete checks where they cost nobody's time.

| When | Runs | Does not run |
|---|---|---|
| Each task and commit (pre-commit hook) | lint, typecheck, unit tests affected by the change | full unit tests, E2E |
| Each push to `main` (GitHub Actions) | `ai check`, lint, typecheck, full unit tests, from phase 6 with coverage | E2E before phase 8, except the smoke suite in phase 6 |
| Milestone close (phase 6) | full unit tests with coverage. E2E specs are **written**. Web: the **smoke suite**, at most 5 journeys | the other E2E specs, mobile E2E |
| Coding complete (phase 7) | the full web E2E suite once. Mobile E2E only after the owner confirmed that the product is done | - |
| After v1 (phase 8) | each change adds or updates its E2E spec. E2E runs in GitHub Actions, and only a commit that passed it goes to production | the full E2E suite on a developer machine |

## What enforces it

- `.ai/core/githooks/pre-commit` starts only `lint`, `typecheck` and `test_affected` from `.ai/project.yaml`. Changes to documents start none of them.
- `pre-commit` refuses when code is in the folder but not in the commit: the tests would pass here and fail in CI.
- `ai run coverage` fails below `coverage_targets`. From phase 6 CI runs it after the full unit tests.
- `ai check` rejects a product whose `test_affected` is the same command as `test_full`.
- `ai test e2e` and a manual start of the E2E workflow refuse before phase 7, and from phase 8 it runs only a named spec on a developer machine: `ai test e2e -- <spec>`.
- `ai test e2e --smoke` refuses before phase 6. `ai check` rejects a smoke suite that is the same command as the full one.
- `ai test e2e --mobile` refuses until `gates.product_done` has a date.
- The workflows ask `ai ci plan` whether E2E and the deployment may start. It compares with the last **green** run, so a cancelled or red run cannot hide a change.

## The 60 second target

The hook warns when it takes longer. Then, in this order: check that `test_affected` really selects by change, split slow test files, move integration tests out of the unit suite. Do not remove tests.

## Unit tests

- Test business logic, data transformations, state management, services and validation.
- Do not test trivial presentational components, framework behaviour or generated code.
- A bug fix starts with a test that fails because of the bug.
- Coverage targets are in `coverage_targets`. The default is 80 % for domain and services. There is no global target for UI code. `coverage_paths` names the folders of each target, `coverage_report` the file with the result.

## E2E tests

- Cover critical journeys only: the ones where a failure costs the user data, money or access.
- Find elements by the test IDs in the screen specs, or by role. Never by CSS class or position.
- Each test creates its own data, or uses data seeded for it. Tests run in any order.
- Wait for a visible state. `ai check` rejects fixed sleeps and unknown test IDs.
- A flaky test is a bug: find the cause. A retry may collect evidence but is not a fix.
