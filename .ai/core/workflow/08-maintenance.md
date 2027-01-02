# Phase 8: Maintenance

Every feature, change and bug fix after v1. **Skills:** `change`, `analyze-change-impact`, `write-e2e-tests`, `send-app-build`. **Agents:** `developer`, `test-engineer`, `reviewer`.

**Entry:** `gates.release` has a date.

## Steps

1. Follow `.ai/core/workflow/change-request.md`.
2. From here on each change is tested and checked with `review-code-changes` before its commit. A bug fix starts with a failing unit test. Add an E2E spec only when the bug broke a critical journey.
3. A new feature adds its E2E spec in the same commit or series of commits.
4. Push. GitHub Actions runs the unit tests, then web E2E, then the deployment. Follow all of it and fix until it is green. With `github_actions: build` the unit tests run here instead, see `.ai/core/workflow/test-policy.md`.
5. To debug one spec on your machine: `ai test e2e -- <spec>`. Do not run the whole suite there.
6. Mobile E2E: ask the owner, then start it by hand before a store release: in GitHub Actions, or with `github_actions: build` on a developer machine with `ai test e2e --mobile`.
7. Update `CHANGELOG.md`. For a release, write `docs/05-release/v<x.y>.md` with `.ai/core/templates/release.md`.
8. No independent review runs for each change. When the owner asks for one before a large release, use `final-review` for what changed since the last reviewed commit.
9. Run `retro` after a release or after a bug that reached users.

## Production

- **Only `ci.yml` deploys,** and only the commit that passed all checks and the full web suite in the same run. Never deploy from a machine, and never let the host deploy from `main` by itself.
- `ai deploy` runs `commands.backup`, `commands.migrate` and `commands.deploy` in this order and stops at the first failure. The last command of `deploy` asks the new version for a page or health address, so that a dead version makes the run red.
- **Database changes** follow expand, migrate, contract (`design-data-model`): the version before must still work with the new schema, because going back restores code, not data. A change that deletes or rewrites user data needs the owner's yes.
- **Backups** contain user data. They never go into the repository, logs or workflow artifacts.
- **The deployment failed or users see an error:** go back first, then look for the cause. `git revert` the commits and push: the old version goes through all checks and is deployed again. If that is too slow, use the host's own way back from `docs/03-specs/runbook.md`, and push the revert too. Running an old run again does not deploy it. Tell the owner at once.
- With `e2e_trigger: manual` a push does not deploy. Start both together: `gh workflow run ci.yml -f full=true`.
- Apps in a store are not deployed here. The owner releases them. When the owner has to try a change on a real phone, use `send-app-build`.

**Done when:** documents, code and tests agree, and all runs are green.

**Gate:** none, except for the cases named in the change request file.
