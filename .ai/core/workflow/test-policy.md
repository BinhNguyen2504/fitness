# Test policy

**Experience first, quality at the end.** While the product is being built, screens and flows change, and a complete test of something that changes again is wasted. So the tests are **written along the way** and **run once**, after the owner said that the product is done (`gates.product_done`).

| When | Written | Runs | Does not run |
|---|---|---|---|
| Each task, phases 5 and 6, and the remarks in phase 7 | simple unit tests of the feature, E2E specs, review criteria | pre-commit hook: lint, typecheck, unit tests affected by the change. On GitHub, with `github_actions: full`: `ai check`, lint, typecheck | all unit tests, coverage, E2E, any review |
| Phase 7, after the owner's yes | what is missing | all unit tests with coverage, the full E2E suite once, mobile E2E, then `final-review` | - |
| After v1 (phase 8) | each change adds or updates its unit tests and E2E specs | the hook as above, `review-code-changes`. On GitHub all unit tests, coverage and E2E, and only a commit that passed them goes to production | the full E2E suite on a developer machine |

## When GitHub only builds the app

`github_actions: build` in `.ai/project.yaml` is the default for products without a web part. Building takes about a minute, UI tests take many, and the free macOS minutes of a month are few. So GitHub builds and never tests. Tests are still **written with the code**, and nothing runs twice for nothing:

| When | On this machine | On GitHub |
|---|---|---|
| Each task | the pre-commit hook: lint, typecheck, affected unit tests | nothing |
| Code that no machine here can compile, such as views written on Linux | nothing | **one** build for a group of tasks, before more code is built on top of it |
| Milestone close (phase 6) | nothing more | one build, `send=false` |
| Phase 7, the owner tries the product | nothing more | the build for the owner |
| Phase 7, after the owner's yes | `ai run coverage`, `ai test full` and E2E, once | - |
| After v1 (phase 8) | affected tests for each change. Before a release: `ai test full`, and E2E if the owner agrees | the build for the release |

- **"Green" and "the run is green" mean here:** the pre-commit hook passed and `ai push` succeeded. After the owner's yes in phase 7, and before a release, also: `ai test full` passed on this commit. Always: the newest build of the app is not red. Do not wait for a run after a push.
- **Repeat only what failed.** After a fix run the failed test, and the whole suite once more at the end. Never run a suite again when the product has not changed since it passed.
- Start a build with `gh workflow run app-build.yml -f platform=<ios or android> -f send=false`, follow it with `gh run watch`. `ai ci status` shows the newest build of each platform, its commit, and how many commits changed the product since. A red build is the first task. On a machine that can compile the app, `ai run build_ios` or `ai run build_android` does the same without using minutes.
- Write into `docs/05-release/v1.md` which machine ran the tests, on which commit, and the result. Nobody else has a record of it.
- This machine cannot run a suite, for example XCUITest on Linux: note it as a blocker in `STATE.md` for a machine that can. Do not move tests to GitHub without the owner's yes.

## What enforces it

- `.ai/core/githooks/pre-commit` starts only `lint`, `typecheck` and `test_affected` from `.ai/project.yaml`. Changes to documents start none of them.
- `pre-commit` refuses when code is in the folder but not in the commit: the tests would pass here and fail in CI.
- `ai run coverage` fails below `coverage_targets`. CI runs it after the full unit tests.
- `ai check` rejects a product whose `test_affected` is the same command as `test_full`.
- Until `gates.product_done` has a date, `ai test e2e` and a manual start of the E2E workflow refuse, and `ai test full` does nothing on GitHub. From phase 8 a developer machine runs only a named spec: `ai test e2e -- <spec>`.
- `ai check` asks for `docs/05-release/review-criteria.md` from phase 7, and for an approving `docs/05-release/final-review.md` in phase 8.
- `ai check` rejects a workflow that tests when `github_actions` is `build`, and `build` for a web product or one with `commands.deploy`.
- The workflows ask `ai ci plan` whether E2E and the deployment may start. It compares with the last **green** run, so a cancelled or red run cannot hide a change.

## The 60 second target

The hook warns when it takes longer. Then, in this order: check that `test_affected` really selects by change, split slow test files, move integration tests out of the unit suite. Do not remove tests.

## Unit tests

- While the product is being built, a few simple ones per feature are enough. The targets below hold from the owner's yes on.
- Test business logic, data transformations, state management, services and validation.
- Do not test trivial presentational components, framework behaviour or generated code.
- A fix of a rule or of saved data starts with a test that fails because of the bug. A fix of how something looks is checked by looking, until the owner's yes.
- Coverage targets are in `coverage_targets`. The default is 80 % for domain and services. There is no global target for UI code. `coverage_paths` names the folders of each target, `coverage_report` the file with the result.

## E2E tests

- Cover critical journeys only: the ones where a failure costs the user data, money or access.
- Find elements by the test IDs in the screen specs, or by role. Never by CSS class or position.
- Each test creates its own data, or uses data seeded for it. Tests run in any order.
- Wait for a visible state. `ai check` rejects fixed sleeps and unknown test IDs.
- A flaky test is a bug: find the cause. A retry may collect evidence but is not a fix.
