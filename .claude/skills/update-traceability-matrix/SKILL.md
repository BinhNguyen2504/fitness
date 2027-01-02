---
name: update-traceability-matrix
description: Maintains the matrix that links each story to its screens, API operations, tables and tests, and finds gaps. Use when a story, screen, endpoint, table or test is added, changed or removed, and before a phase gate.
---

<!-- GENERATED - edit .ai/ instead, then run: node .ai/core/scripts/ai.mjs sync -->

# Update the traceability matrix

File: `docs/03-specs/traceability.md`. Template: `.ai/core/templates/traceability.md`.

1. One row per story: screens, API operations, tables, unit tests, E2E specs, milestone.
2. Use IDs and file paths, no descriptions. Write `-` for "not needed" and `TODO` for "missing". Never leave a cell empty.
3. Look for gaps in both directions:
   - a Must story without a screen or operation,
   - a screen, operation or table that no story needs: remove it, or find the missing story,
   - a critical journey without an E2E spec after its milestone closed.
4. **When a screen changes, its E2E specs change in the same commit.** The matrix tells you which ones. The same holds for `docs/05-release/review-criteria.md`. Neither runs before phase 7, so nothing else would warn you.
5. When something is removed, remove it from all columns.

Report the gaps you found, not the whole table.
