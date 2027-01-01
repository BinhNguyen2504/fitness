# Phase 1: Requirements

Make the product unambiguous before anything is designed. **Skills:** `elicit-requirements`, `write-user-stories`. **Agent:** `product-analyst`.

**Entry:** `docs/00-idea.md` exists.

## Steps

1. Ask in rounds of 5 to 8 questions, most important first, each with a recommended default. The owner may answer "defaults". Save the answers after each round, so that another agent can continue.
2. Stop asking when the next answer would not change scope, a story or a quality target. Usually after 2 or 3 rounds.
3. Write the PRD: problem, personas, goals and how to measure them, scope **in / out / later**, assumptions, open questions.
4. Write user stories with acceptance criteria (Given/When/Then). Include failure cases.
5. Write quality requirements with numbers: performance, offline, security, privacy, accessibility, supported versions.
6. Write the glossary. Use its terms in all later documents and in code.
7. Read all four files once as a critic: contradictions, vague words, stories without a persona, scope that no story covers, tests planned for a phase in which they do not run (`test-policy.md`). Fix them.

**Outputs:** `docs/01-requirements/prd.md`, `user-stories.md`, `nfr.md`, `glossary.md` in the same folder

**Done when:** every "in" item has at least one story, every story has testable criteria, and each open question has an owner and a date or phase. No open question would change a story.

**Gate: owner.** Use the `gate` skill. After the yes: date in `gates.requirements`, `phase: 2`.
