# Git and CI policy

`main` is the only long-lived branch. There are no feature branches and no pull requests.

## Each task

1. `git pull --rebase` and `ai setup` at the start of the session. `ai claim <task>` before you start a task.
2. Work, then `git add` and `git commit`. One task is one commit, with its state files.
3. `ai push`. It rebases on `origin/main`, pushes to `main`, and tries again when another agent was faster. It has no options and never forces.
4. `ai ci watch`.

Never force-push, delete `main` or use `--no-verify`. `ai push` cannot do it, the providers' rules deny the flags, and the pre-push hook rejects a push that rewrites `main`. A GitHub ruleset for `main` with "Block force pushes" and "Restrict deletions" is the only protection that no local tool can skip. GitHub offers it for public repositories, and for private ones only with a paid plan.

If `ai push` reports a conflict, run `git pull --rebase origin main`, keep the intent of both sides and run the affected tests again. In `.ai/state/STATE.md` keep the newer facts. For generated files, resolve the source in `.ai/`, then run `ai sync`.

## More than one agent

`ai claim <task>` reserves a task on the remote as `refs/claims/<task>`. It makes no commit and starts no CI run. `ai claim` lists what is taken. `ai push` ends the reservation when the task is `done` or `blocked`. To put a task back: `ai claim <task> --release`.

- Another copy holds the task: take the next one. Parallel tasks must not touch the same files.
- Two sessions in one folder share one reservation and one set of files. Give the second one its own clone or worktree.
- A session ended without a handoff and its task is stuck: the message shows how long it has been held. When the owner confirms that the session is over, or `handoff.md` says so, use `ai claim <task> --take`.
- The remote refuses claims, or you may not run the command: set the task to `doing` by hand, go on, and say once that only one agent should work. This is not a blocker.

## Commit messages

`<type>(<scope>): <what changed>` in English, at most 100 characters. Types: feat, fix, docs, style, refactor, perf, test, build, ci, chore, revert. The `commit-msg` hook checks this. Say what changed for the product, not who changed it.

## CI is part of the task

With `github_actions: build` a push starts no run. Skip steps 1 and 2, and treat a red app build like a red run. See "When GitHub only builds the app" in `.ai/core/workflow/test-policy.md`.

1. After every push follow the run: `ai ci watch`. While it runs you may start the next task, but come back to the result before you push again.
2. If it is red: `ai ci logs`, find the root cause, reproduce it with the smallest local test, fix it, commit as `fix(ci): ...` or `fix(<scope>): ...`, push, follow again.
3. Never skip, delete, weaken or retry a test only to get a green run.
4. Count attempts for the same failure under "CI fix attempts" in `STATE.md`. Set it to 0 when the run is green.
5. Stop and report to the owner after 3 failed attempts on the same failure, or at once if the cause is outside the code: secrets, quota, runner outage, an external service. Give the diagnosis, what you tried and what you need.

`ai ci` needs the GitHub CLI. Without it, read the runs through the GitHub MCP server or the Actions page and follow the same steps.

Do not push a commit only to record that a run is green. Write the result into `STATE.md` with the next task, or in the handoff.

## If your environment put you on a branch

The work is finished only when it is on `main`. Commit, then run `ai push` on the branch: it puts the commits on `main`. Then delete the temporary branch: `git push origin --delete <branch>`.

| Environment | What to expect |
|---|---|
| Local, any provider | You are on `main`. Nothing special. |
| Claude Code in the cloud | Starts on a `claude/*` branch. Pushing to `main` works when the cloud environment allows it. The branch cannot be deleted from there, so `.github/workflows/cleanup-agent-branches.yml` removes it later. |
| Codex in the cloud | Not documented. Try `ai push`. |
| Antigravity remote | Not documented. Try `ai push`. |

**If the push to `main` is refused,** and only then: push the rebased work to `land/<short-name>`. The workflow `.github/workflows/land-agent-branch.yml` fast-forwards `main` to it without a review and starts CI. The owner must first set the repository variable `ALLOW_AGENT_LANDING` to `true`. Tell the owner that this provider needed the fallback.

## Runner minutes

- Products without a web part use GitHub only to build the app: `github_actions: build` in `.ai/project.yaml`.
- Linux runners are the default. macOS and Windows runners cost a multiple of a Linux minute on private repositories, so use them only by manual start or per milestone.
- E2E starts on push from phase 8. To save minutes, set `e2e_trigger: manual` in `.ai/project.yaml` and start it by hand: `gh workflow run ci.yml -f full=true`. Then a push does not deploy either.
