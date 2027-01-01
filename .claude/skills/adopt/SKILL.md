---
name: adopt
description: Brings this boilerplate into a project that already has code, documents and rules, without losing any of them. Use when the owner says "adopt", "apply the boilerplate to", "đưa boilerplate vào" or "áp dụng boilerplate cho" an existing project, or when STATE.md says that an adoption is unfinished.
---

<!-- GENERATED - edit .ai/ instead, then run: node .ai/core/scripts/ai.mjs sync -->

# Adopt

Follow `.ai/core/workflow/adopt.md`. This skill adds what goes wrong without care.

- **Never use `ai new` for an existing project.** It deletes `docs/`. Never copy `.ai/` by hand either.
- The command runs in the boilerplate and takes the folder of the project: `node .ai/core/scripts/ai.mjs adopt <folder> --name <name> --types <types> --mcp ""`.
- Look at the project first: last commits, open reviews, state files. Is something half done? Say so and stop: it is finished under the old rules.
- Show the preview as a short table for the owner: what stays, what moves, what changes in daily work. Do not paste the output.
- It reads only files that git tracks, and stops if an ignored file is where generated files will be. Such a file may hold a secret: do not open it and do not commit it, ask the owner where it belongs.
- `ai adopt` moves text. It does not understand it. Contradictions between the old rules and the core are your work, and nobody else will notice them.
- The owner's past decisions stay valid. Do not reopen them, and do not let a default of the core replace one silently.
- Try risky steps in a clone first when the owner is in doubt: the preview cannot show whether tests and CI work.
