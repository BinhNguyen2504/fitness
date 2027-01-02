# Phase 4: Planning

Choose the stack, cut the work into milestones and create the empty app. **Skills:** `select-tech-stack`, `plan-implementation`. **Agent:** `architect`.

**Entry:** `gates.specification` has a date.

## Steps

1. **Stack.** Propose one, with reasons and alternatives, from the profiles in `.ai/core/stacks/` and `.ai/local/stacks/`. Record it as `docs/adr/<nnnn>-tech-stack.md`. The owner approves it together with the roadmap.
2. **Roadmap.** Milestones are vertical slices: each ends in something the owner can use. Milestone 1 is the smallest slice through all layers. Put the largest risk early.
3. **Production.** If the product is deployed, decide where, how a backup is made before each database change and how to go back, and write it into the stack ADR. Nothing but `ci.yml` may deploy: turn off automatic deployment from Git at the host.
4. **Tasks** for milestone 1 in `.ai/state/backlog.md`: one commit each, half a day at most, with stories, size (S, M) and dependencies. Later milestones get titles only, but the roadmap gives each its stories and what "done" means, because the owner approves all of them now.
5. **List what only the owner can provide,** for all milestones: accounts, keys (names only), devices, a budget, store and hosting access. Apps: the Telegram bot for builds (`.ai/README.md`), and for iOS what the owner's certificate allows, such as push notifications or iCloud. Say which milestone needs it. Asking now avoids stops during coding.
6. **Ask for the gate now,** before the scaffold: the stack, the whole roadmap and the list. After the yes: write the numbers of **all** milestones to `gates.milestones`, set `milestone: 1`.
7. **Scaffold** the app with the stack's official generator. Fill `stack`, `commands`, `app_files`, `e2e_paths`, `coverage_report` and `coverage_paths` in `.ai/project.yaml`. Write stack rules to `.ai/local/instructions.md`.
8. **CI.** Fill the marked setup parts in `.github/workflows/ci.yml` and `.github/workflows/e2e.yml`, for apps also `app-build.yml`. With `github_actions: build` there is only `app-build.yml`. Pin the tool versions named in `stack.tools`.
9. Prove the commands: run `ai run lint`, `ai run typecheck`, `ai test affected` and `ai test full` once, with one real unit test. Push and get a green run. With `github_actions: build` start one app build instead (`send=false`).
10. Set `phase: 5` and go on without asking.

**Outputs:** `docs/adr/`, `docs/04-plan/roadmap.md`, `.ai/state/backlog.md`, the scaffold, working commands and CI

**Done when:** a fresh clone passes `ai setup`, `ai check` and CI, and the pre-commit hook takes less than 60 seconds.

**Gate: owner,** once for the whole plan. The next time the owner is needed is phase 7, to try the product. Only a milestone that is added later needs its own approval.
