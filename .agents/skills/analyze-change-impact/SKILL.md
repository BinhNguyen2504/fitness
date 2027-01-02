---
name: analyze-change-impact
description: Finds everything a requested change touches - stories, screens, API, data, tests, existing functions at risk - using the traceability matrix. Use when a feature or change outside the approved plan is requested, or before altering a finished screen.
---

<!-- GENERATED - edit .ai/ instead, then run: node .ai/core/scripts/ai.mjs sync -->

# Analyse the impact of a change

1. Describe the change as a difference: today, afterwards.
2. Find the affected rows in `docs/03-specs/traceability.md`. Then search the code: the matrix may be incomplete. Correct it if so.
3. For each affected screen, **list everything the user can do there today** from its spec, and check it against the code. Mark each item: stays, changes, is removed. A removal needs the owner's yes.
4. Data: does the schema change, what happens to existing data, do old app versions still work with the new API?
5. Tests: which unit tests describe the old behaviour, which E2E specs use the changed screens and test IDs, which review criteria describe them? They change in the same commit.
6. Risks: performance, permissions, privacy, store rules, cost.
7. Estimate: number of tasks, and small or not according to `.ai/core/workflow/change-request.md`.

Output: the impact section in `docs/06-changes/CR-<nnn>-<name>.md`, or a few lines in the chat for a small change. End with your recommendation: do it now, later or differently.
