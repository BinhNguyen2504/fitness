# Adopt: bring the boilerplate into an existing project

For a project that has code but not this system. **Skill:** `adopt`. **Agent:** `architect` for commands and CI.

**Entry:** no task is half done and no review is open in the project, its branch is `main`, and everything is committed and pushed. If not, finish that first under the old rules. Work on a computer where `ai push` works, not in a cloud agent.

## Steps

1. **Preview**, from the boilerplate: `ai adopt <folder> --name <name> --types <...> --providers <...> --mcp ""`. Nothing in the project changes. Show the owner in plain words: what moves, what is set aside, what will be different in daily work. Ask once whether to apply it.
2. **Apply** with `--apply`, then work in the project. Everything up to step 9 becomes one commit.
3. **Rules.** Read `.ai/local/instructions.md` against `.ai/core/instructions.md`.
   - Delete what the core says too, and what has expired.
   - Keep each rule of the owner that differs, and say that it wins: "Exception to the core: ...". A missing exception is the most likely way to break a running project.
   - Keep approvals as the project has them. If somebody else than the owner may approve, name who, for what, and where the owner said so.
   - Aim at 40 lines. Move procedures to a document or skill and link it.
4. **Set aside.** For each file in `.ai/local/adopted/`: settings go to `.ai/local/adapters/<provider>/`, roles to `.ai/local/agents/` with `access` and `model`, MCP servers to `mcp` in `.ai/project.yaml`. Show the owner each permission that you would take over or drop. Delete the file afterwards. Repair the links that the preview named.
5. **Documents.** Do not rename or rewrite them. Name them under `documents` in `.ai/project.yaml`. One document may stand for several. A document counts only if it really covers the topic: `ai check` sees the file, not the content. What is missing becomes a task in the backlog, or a short new document that marks what you assumed.
6. **Commands.** Fill `stack`, `commands`, `e2e_paths` and coverage from the profile in `.ai/core/stacks/` and the scripts that exist. Run each one. If it fails, check the version of the toolchain first, then whether it failed before too: that is a finding, not part of this commit. If existing E2E tests break the rules for `e2e_paths`, leave it empty and add a task. Check that CI can install everything that E2E needs.
7. **State.** Real phase and milestone in `.ai/project.yaml`. `gates` gets the dates of approvals that are on record, never today's date. `gates.milestones` lists the open milestones only; the closed ones stay in the old documents. Open work goes to `.ai/state/backlog.md`, the exact next step to `STATE.md`. Link the old handoff and log, do not copy them.
   - Does a procedure of the project depend on commit hashes or on several commits in one push? `ai push` rebases when `main` has moved. Write down what to do then.
   - Does the project have a state file or tool of its own? Say in `.ai/local/instructions.md` which one decides, and until when. Two sources for the same fact will drift apart.
8. **CI and production.** Fill the setup parts in `.github/workflows/`. Old workflows must not repeat what `ci.yml` does. With `github_actions: build`, the default without a web part, only `app-build.yml` stays: remove old workflows that test, and keep a limit on minutes that the project has. Production rules: `08-maintenance.md`. Changing how the product is deployed needs the owner's yes.
9. `ai setup`, `ai sync`, `ai check`. Read the generated `AGENTS.md` once from top to bottom as a new agent would: is there any sentence that contradicts another?
10. Commit `chore: adopt ai-product-boilerplate <version>`, `ai push`, follow CI until it is green. Then test it: start a new session, say only "continue", and see whether it names the right next step.

**Done when:** `ai check` passes in the real phase, `.ai/local/adopted/` is gone, CI is green, and a new session continues correctly.

**Gate:** the owner's yes in step 1.

**To go back:** before the commit `git stash -u`, afterwards `git revert`.
