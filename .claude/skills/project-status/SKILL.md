---
name: project-status
description: Reports in a few lines where the project stands - phase, milestone, tasks, CI, blockers, next step. Use when the owner asks for the status, "where are we", "đang ở đâu", or at the start of a session.
---

<!-- GENERATED - edit .ai/ instead, then run: node .ai/core/scripts/ai.mjs sync -->

# Project status

1. Read `.ai/project.yaml`, `.ai/state/STATE.md`, `.ai/state/backlog.md`, and `.ai/state/handoff.md` if it exists. Run `node .ai/core/scripts/ai.mjs ci status`.
2. Compare them with `git log -5` and `git status`. If the files are outdated, correct them and say so.
3. Answer in the owner's language, at most 8 lines:
   - phase and milestone, tasks done and open,
   - CI of the newest commit on `main`: green, red, running, no run yet or not available, exactly as `ai ci status` says. Never the run of another repository, such as the boilerplate,
   - blockers, and what you need from the owner,
   - the next step.

Report facts from files and commands, not from memory of the chat. This skill changes nothing except outdated state files.
