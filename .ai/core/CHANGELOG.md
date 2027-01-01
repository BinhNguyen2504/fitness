# Boilerplate changelog

`ai upgrade` shows the entries between the installed and the new version. Mark changes that need work in a project with **Action**.

## 1.3.0

- **`ai adopt <folder>`** brings the boilerplate into a project that already has code. Without `--apply` it only shows what would happen. Code, documents, README and history stay. Rules and skills move to `.ai/local/`. What cannot be converted is set aside in `.ai/local/adopted/`, and `ai check` fails until that folder is empty. New skill `adopt` and workflow file `adopt.md`.
- **`documents`** in `.ai/project.yaml`: a project with documents of its own says where they are and does not have to rename them.
- `ai sync` keeps scripts of a skill executable and copies images unchanged.
- Skills in `.ai/local/skills/` without "Use when ..." or with over 200 lines give a warning and no longer an error.

## 1.2.0

From a critical review of 1.1.0.

- **CI could be green without E2E.** A push of code followed by a push of state files cancelled the first run, and the second one saw only documents. CI now compares with the last green run.
- **Production:** new job `deploy` and command `ai deploy`. Only a commit that passed all checks and the full web suite in the same run is deployed, and a backup comes before each database change. A new push no longer cancels a running deployment. Taking a commit back deploys again, and an old run that is started again does not.
- **Milestone close:** a short smoke suite for the web runs in phase 6, each screen is compared with the approved prototype, and the owner sees 3 to 6 screenshots. No answer is needed.
- **Tasks are reserved:** `ai claim <task>` keeps two agents from building the same one. It makes no commit and starts no CI run.
- **`ai check` looks at the work, not only at the approval date:** the documents of each phase, a file for each closed milestone with its screens, and no open task in a closed milestone.
- **Coverage targets are enforced** by `ai run coverage`, and by CI from phase 6.
- **Secrets:** also Stripe, Supabase, Google OAuth, Figma, AWS, GitLab, npm and SendGrid keys, and addresses with a password.
- `pre-commit` refuses when code is in the folder but not in the commit.
- **Action:** copy `.github/workflows/ci.yml` and `e2e.yml` from this version and put your project setup back between the markers. An upgrade does not change them.
- **Action:** add to `.ai/project.yaml`: `commands.e2e_smoke`, `backup`, `migrate`, `deploy`, and `coverage_report`, `coverage_paths` (see `.ai/core/templates/project/project.yaml`). From phase 5 `ai check` says which are needed.
- **Action:** if your host deploys `main` by itself, turn that off. See `.ai/core/stacks/web.md`.

## 1.1.0

- **The owner approves the plan once and tests once.** Phase 4 asks for the stack, the whole roadmap and everything that only the owner can provide. Then the agent builds, tests and closes all milestones without asking. Phase 7 hands over the finished product with one test guide, collects all remarks in one list, and asks one question for mobile E2E and the release.
- **Action:** in a project in phase 5 or 6, ask the owner once to approve the remaining milestones and add all their numbers to `gates.milestones`.

## 1.0.2

From a comparison of Codex and Claude Code on the same product idea.

- New command `ai push`: rebases on `main` and pushes, never forces, takes no arguments. **Action:** use it instead of `git push origin main`, also in your own `.ai/local/` rules.
- Codex could run `git push origin HEAD:main --force` without asking. Its rules now allow only `ai push`. Claude Code denies `--no-verify` and forced pushes wherever the flag stands.
- Requirements: a default is the smallest scope that does what the owner wrote, and questions that change a story are asked before the gate.
- Gate: the run of the commit that you show must be green. In phase 4 the scaffold comes after the approval.
- E2E does not start before phase 7, also not by hand in GitHub Actions.
- `ai check` rejects `test_affected` that is the same command as `test_full` from phase 5. **Action:** if it fails, make `test_affected` select by change.
- `ai setup` fails when the git hooks cannot be installed, and runs at the start of each session.
- Both Claude Code and Codex review through the `reviewer` agent before each task commit.

## 1.0.1

- `ai upgrade` can read a private boilerplate repository through the login of the GitHub CLI.

## 1.0.0

- First version: workflow with phases 0 to 8, 25 skills, 6 agent roles, templates, stack profiles, MCP catalogue.
- Adapters for Claude Code, OpenAI Codex and Google Antigravity.
- `ai` CLI, git hooks and GitHub Actions.
