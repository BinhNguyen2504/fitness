---
name: retro
description: Turns problems from recent work into lessons with evidence and a file, check or hook that prevents them. Use when a milestone closes, after a release, after a failure that cost much time, or when the owner says "retro".
---

<!-- GENERATED - edit .ai/ instead, then run: node .ai/core/scripts/ai.mjs sync -->

# Retrospective

1. Collect evidence since the last one: `git log`, red runs, `fix(ci)` commits, fixes of fixes, blocked tasks, `.ai/state/log/`, corrections by the owner.
2. Keep only what cost real time or could happen again. Often 1 to 3 items. "Nothing new" is a valid result.
3. For each: problem, evidence (commit, file or run), root cause, and the **smallest change that prevents it**. Prefer in this order: a script or CI check, a hook, a template, a skill or rule.
4. Make that change now, in `.ai/local/`, code or CI. Then add the entry to `.ai/local/knowledge/lessons-learned.md` with `- **Enforced by:**` and the path. `ai check` fails if the path does not exist.
5. Remove rules that no longer help. Instructions must stay short.
6. **Useful for every project?** Show it to the owner as a proposal for the boilerplate: the rule, the reason, the file in `.ai/core/`. Leave out names and details of this product. Do not edit `.ai/core/` here; the next upgrade would replace it.
