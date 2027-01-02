---
name: select-tech-stack
description: Proposes a technology stack with reasons, alternatives and CI cost, records it as an ADR and fills stack and commands in .ai/project.yaml. Use when phase 4 starts, or when a stack decision must be made or changed.
---

<!-- GENERATED - edit .ai/ instead, then run: node .ai/core/scripts/ai.mjs sync -->

# Select the stack

1. List what the specifications demand: platforms, offline, realtime, data size, sign-in, background work, budget, the owner's experience. These are the criteria.
2. Read the matching profiles in `.ai/core/stacks/` and `.ai/local/stacks/`.
3. Check current versions, support status and prices in the official documentation. Do not rely on memory.
4. Propose **one** stack and compare it with 1 or 2 alternatives: fit, cost, risk, how well agents can test it, what it would cost to leave. Prefer few, common, maintained parts.
5. **Where does it build?** Cloud agents run Linux. For iOS, plan what is tested on Linux, when macOS builds run and how many minutes per month that costs. Without a web part GitHub only builds the app (`github_actions: build`), so also say which machine runs the E2E tests in phase 7. See `.ai/core/stacks/swift-ios.md`.
6. Write `docs/adr/<nnnn>-tech-stack.md` from `.ai/core/templates/adr.md`. The owner approves it with the roadmap.
7. After the approval fill `.ai/project.yaml`:
   - `stack.summary`, `stack.profiles`, `stack.tools` with the minimum version of every tool that a developer needs. `ai doctor` checks them. Do not write version workarounds into instructions.
   - `coverage_report` and `coverage_paths`: where the report is, and the folders with rules and services. Make the tool also report files that no test loads.
   - For a deployed product `deploy`, and with a database `backup` and `migrate`. See the profile and `.ai/core/workflow/08-maintenance.md`. The commands that change production read their secrets from the GitHub environment `production`.
   - For apps `build_android`, `build_ios` and `app_files`. `send-app-build` sends these files to the owner.
   - `commands`, `e2e_paths`. `test_affected` must really select by change; the profiles show how.
8. Write rules for the stack to `.ai/local/instructions.md`: structure, naming, state management, what not to use. 15 lines are enough.
9. Run `lint`, `typecheck`, `test_affected` and `test_full` once and show that they work. Coverage and E2E run in phase 7, the deployment in phase 8.

No fitting profile? Copy the structure of an existing one to `.ai/local/stacks/<name>.md`.
