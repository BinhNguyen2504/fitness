---
name: design-data-model
description: Designs entities, relations, constraints, indexes, row-level permissions and deletion rules, with an ER diagram. Use when specifying storage in phase 3, or before any schema change or migration.
---

<!-- GENERATED - edit .ai/ instead, then run: node .ai/core/scripts/ai.mjs sync -->

# Design the data model

Output: `docs/03-specs/data-model.md`. Template: `.ai/core/templates/data-model.md`.

1. Take the nouns from the glossary. Draw a Mermaid `erDiagram`.
2. For each entity: fields with type, required, default, constraint, and who sets the value.
3. **Let the database enforce** what must always be true: unique, foreign key, check. Do not leave it only to the app.
4. **Permissions:** a table of role by operation for each entity. With row-level security, write the rule in one sentence and then as an expression. The default is no access.
5. **Deletion:** what happens to children, whether it can be undone, when it is final, and what an account deletion removes.
6. **Time:** store instants in UTC. A "day" of the user needs the user's time zone; write down which one counts and what happens when it changes.
7. **Offline or sync:** IDs made on the device, change time, how deletions are transferred, which change wins.
8. Indexes for the queries that the screens need, with the expected number of rows.

**Changing an existing model:** plan expand, migrate, contract. Describe how existing rows are converted and how to go back. Never edit a migration that was already applied.
