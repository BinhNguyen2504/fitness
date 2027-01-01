---
name: handoff
description: Saves the exact state of the work to .ai/state/, commits and pushes it, so that another provider, machine or session can continue without explanation. Use when a session ends, before switching provider or machine, or when the owner says "handoff" or "bàn giao".
---

<!-- GENERATED - edit .ai/ instead, then run: node .ai/core/scripts/ai.mjs sync -->

# Handoff

1. **Land the work.** Everything is committed and on `main`. If something is unfinished but does not break `main`, commit it and say so in the handoff. If it would break `main`, finish or remove it.
2. **CI.** Follow the last run. Green, or recorded as a blocker in `STATE.md` with the diagnosis and the number of attempts.
3. **Overwrite `.ai/state/STATE.md`.** Keep its fields. At most 60 lines, no history.
4. **Overwrite `.ai/state/handoff.md`** with `.ai/core/templates/handoff.md`. At most 60 lines. It contains what the files do not show: what you were about to do, what you tried and rejected, answers of the owner that are not in `docs/` yet, uncertain points.
5. **Exact next step:** a file and an action. "Write AC3 of US-007 in `docs/01-requirements/user-stories.md`", not "continue with the stories".
6. **Free the task.** An unfinished task stays `doing`, but run `ai claim <task> --release`, so that the next copy can take it.
7. **Append to `.ai/state/log/YYYY-MM-DD.md`:** provider, environment, what changed, decisions. A few lines.
8. Commit as `docs(state): hand off <topic>`, then `ai push`. Between tasks the state belongs to the commit of the task. Make this separate commit only when you hand over.
9. Tell the owner in one line how to continue: open the project in any provider and say "continue".

**Test:** could an agent that has never seen this chat start within one minute? If not, add what is missing. Decisions belong to `docs/` or `.ai/state/decisions/` (`.ai/core/templates/decision.md`), not only here.
