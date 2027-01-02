# Boilerplate changelog

`ai upgrade` shows the entries between the installed and the new version. Mark changes that need work in a project with **Action**.

## 1.6.0

- **Experience first, quality at the end.** Screens and flows may change until the owner says that the product is done (`gates.product_done`). Until then each feature gets a few simple unit tests, and only those run. E2E specs and review criteria are written and updated with each feature, but they do not run, and nothing is reviewed. No coverage and no smoke suite at a milestone close.
- **Phase 7 has two parts.** First the owner tries the product, as many rounds as they like, and every remark is built. After the yes all unit tests, coverage and E2E run, then **one independent review** of the whole product: a fresh reviewer, a separate copy, a neutral brief, at most 3 rounds. Still one question to the owner.
- New skill `final-review`, new templates `review-criteria.md` and `final-review.md`. `review-code-changes` is for fixes in phase 7 and for changes after v1.
- `ai test e2e` and the E2E workflow refuse until `gates.product_done` has a date. Until then `ai test full` does nothing on GitHub. `commands.e2e_smoke` is optional.
- `ai check` asks for `docs/05-release/review-criteria.md` from phase 7, and refuses phase 8 until `docs/05-release/final-review.md` approves the product or the owner accepted what is open.
- Fixed: after an upgrade `ai check` asked a web product for `app-build.yml`. `ai upgrade` said "nothing to upgrade" when its source was a shallow clone.
- **Action (projects in phase 5 to 7):** start `docs/05-release/review-criteria.md` from the template and fill it for what exists. If the owner already said that the product is done, `gates.product_done` keeps all tests on.
- **Action (projects in phase 8):** create `docs/05-release/review-criteria.md`, and `docs/05-release/final-review.md` with the line `<!-- result: accepted by the owner: released before 1.6.0 -->`.
- **Action:** a project with its own review rounds per gate in `.ai/local/` keeps them until you remove them there.

## 1.5.0

- **For an app without a web part, GitHub only builds.** New key `github_actions` in `.ai/project.yaml`: `build` or `full`. With `build` a push starts nothing on GitHub, and `app-build.yml` runs only when somebody starts it. Tests are still written with the code. Affected unit tests run before each commit, the full unit tests at the milestone close, and E2E when the product is complete, all on a developer machine. This saves the macOS minutes of the month for builds.
- `ai new` and `ai adopt` choose `build` for `ios` and `mobile`, and then leave out `ci.yml` and `e2e.yml`. A web product stays at `full`, because only a tested commit may be deployed.
- With `build`, `ai ci status` shows the newest build of each platform, also of an older commit, and how many commits changed the product since. `ai check` rejects a workflow that still tests.
- An iOS build on GitHub stops after 30 minutes instead of 60.
- **Without the key nothing changes.** **Action (apps without a web part, if you want this):** add `github_actions: build` to `.ai/project.yaml`, delete `.github/workflows/ci.yml` and `e2e.yml`, and copy `app-build.yml` and `land-agent-branch.yml` from this version, with your project setup back between the markers.

## 1.4.0

- **App builds come to the owner's phone.** When the owner has to try an app on a real phone, the agent builds it and sends the file through a Telegram bot. iOS builds have no signature: the owner signs them with their own certificate. New skill `send-app-build`, command `ai send-app`, workflow `app-build.yml`, and `build_android`, `build_ios`, `app_files` in `.ai/project.yaml`.
- Builds are sent at the first milestone with an app (once, to prove the way), in the test round of phase 7 and after its remarks, and when the owner asks. Not for each task or milestone.
- `app-build.yml` with `send=false` is the build that each milestone close needs for iOS code.
- **Action (apps):** copy `.github/workflows/app-build.yml`, fill its setup part, add the new keys to `.ai/project.yaml`, and add `/build/` to `.gitignore` if the project does not ignore its build folder. From phase 5 `ai check` says which are missing. The owner creates the bot once: see `.ai/README.md`.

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
