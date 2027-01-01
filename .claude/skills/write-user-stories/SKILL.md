---
name: write-user-stories
description: Writes user stories with IDs, priorities and Given/When/Then acceptance criteria that include failure cases. Use when scope is known and stories are missing, or when a change adds or alters behaviour.
---

<!-- GENERATED - edit .ai/ instead, then run: node .ai/core/scripts/ai.mjs sync -->

# Write user stories

Template: `.ai/core/templates/user-stories.md`. Output: `docs/01-requirements/user-stories.md`.

1. Group stories into epics that follow the user's work, not technical layers.
2. One story is one outcome for one persona: `US-<nnn>`. IDs are never reused or renumbered.
3. Priority: **Must** (version 1 is useless without it), **Should**, **Could**. If everything is Must, ask again.
4. Acceptance criteria are Given/When/Then with an ID (`AC1`, `AC2`), and each can be checked by one test. Write concrete values.
5. For every story that writes data, add criteria for: invalid input, failed save, the same action twice, and empty state. Add the offline case if the product works offline.
6. Compare with the scope in the PRD: each "in" item has a story, and no story belongs to "out" or "later".

**Split a story** when it has more than about 7 criteria, or an "and" in its goal.

Do not write solutions into stories ("a blue button in the header"). Design decides that.
