# Phase 3: Specification

Write down behaviour precisely enough that any agent builds the same product. **Skills:** `write-screen-specs`, `write-api-spec`, `design-data-model`, `plan-i18n`, `write-analytics-spec`, `check-accessibility`, `update-traceability-matrix`. **Agents:** `architect`, `ux-designer`, `test-engineer`.

**Entry:** `gates.design` has a date.

## Steps

1. Propose the document list. Mark each as required, optional or not needed for this product type, with a reason (table below).
2. Data model with permissions per role, then the API, then the screens. Each refers to the one before.
3. Screen specs: layout, components, states, validation, messages, test IDs, linked stories, and the **hard cases**: failed write, offline, two devices editing at once, repeated taps, undo, long and empty data.
4. Message catalogue: every error with its code, the text for the user and what the user can do.
5. Architecture overview: parts, boundaries, data flow, external services. Stay independent of the stack; phase 4 chooses it.
6. Test strategy: critical journeys for E2E, seed data, what is not tested and why.
7. Traceability matrix: story, screen, API, table, test.
8. Read across the documents once: names, types, limits and states must match.

| Document in `docs/03-specs/` | Web | Mobile / iOS |
|---|---|---|
| `screens/S<nn>-<name>.md`, `messages.md`, `data-model.md`, `architecture.md`, `test-strategy.md`, `traceability.md`, `accessibility.md` | required | required |
| `openapi.yaml` | if there is a backend | if there is a backend |
| `i18n.md` | if there is more than one language, or one is planned | same |
| `analytics.md` | if goals are measured in the product | same |
| `security-privacy.md` | if personal data is stored | required (store privacy forms) |
| `environments.md`, `runbook.md` | before the first deployment | before the first store build |

**Done when:** every story has a complete row in the matrix, and a developer has no open question about behaviour.

**Gate: owner.** After the yes: date in `gates.specification`, `phase: 4`.
