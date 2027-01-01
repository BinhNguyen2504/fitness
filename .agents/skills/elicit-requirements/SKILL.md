---
name: elicit-requirements
description: Clarifies a product idea in short rounds of questions with recommended defaults, then writes the PRD, quality requirements and glossary. Use when requirements are missing or unclear, in phase 1, or when a change request leaves scope open.
---

<!-- GENERATED - edit .ai/ instead, then run: node .ai/core/scripts/ai.mjs sync -->

# Elicit requirements

## Rounds

- 5 to 8 questions per round, the ones that change the most first. Two or three rounds are normal.
- Each question: one sentence, 2 to 4 options where possible, **a recommended default and why**. Number them, so that the owner can answer "1a, 3b, rest default".
- **The default is the smallest scope that does what the owner wrote.** Accounts, sync between devices, sharing, a server, paid services and running costs are a default only if the idea asks for them. Otherwise offer them as an option and say what they add (screens, stories, cost) and what the user loses without them, for example the data when the browser is cleared. Small does not mean crippled: correcting and deleting one's own entries always belongs to the default.
- Ask about facts and decisions, not about solutions. "What happens to a habit when the user misses a day?" is better than "Do you want a streak reset feature?"
- Do not ask what the idea file already answers, or what only the design or stack phase needs.
- After each round, save the answers in `docs/01-requirements/prd.md` right away, update `STATE.md`, commit and push. Another agent may continue. A full handoff between rounds is not needed.

Read [question-bank.md](references/question-bank.md) for topics by product type. Skip topics that do not matter for this product.

## Stop

Stop when another answer would not change scope, a story or a quality target. Write what is left into "Open questions" with a default, so that work can go on.

A question whose answer would change a story is not left over: ask it in one more round before the gate. Typical ones: how to sign in, what happens to the data when something is deleted, free or paid.

## Write

Templates: `.ai/core/templates/prd.md`, `.ai/core/templates/nfr.md`, `.ai/core/templates/glossary.md`.

- Keep every section and column of the templates: personas by name, and the source of each decision (owner chose it, or accepted the default).
- Scope has three lists: in, out, later. "Out" prevents more trouble than "in".
- Mark each statement that the owner did not confirm as an assumption.
- Quality requirements carry a number and a way to measure it. "Fast" is not a requirement; "the list opens in under 1 second with 500 items on a mid-range phone" is. If a test measures it, name a test that runs at that time: E2E does not run before phase 7.
- Goals say how you will know that the product works for its users.

Then use `write-user-stories`.
