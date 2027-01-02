---
name: write-e2e-tests
description: Writes and repairs end-to-end tests for critical journeys with test IDs, isolated seeded data and no fixed waits. Use when a feature with a critical journey is built, when a screen with E2E specs changes, or when an E2E run fails.
---

<!-- GENERATED - edit .ai/ instead, then run: node .ai/core/scripts/ai.mjs sync -->

# Write E2E tests

**When may they run?** Until the owner said that the product is done (`gates.product_done`): write them with the feature and keep them up to date, do not run them. After that, in phase 7: the full suite once, web and mobile. Phase 8: in GitHub Actions. `ai test e2e` and the E2E workflow enforce this, also for a manual start. Details: `.ai/core/workflow/test-policy.md`.

## Write

1. Take the critical journeys from `docs/03-specs/test-strategy.md`. One journey is one test: what the user does, then what the user sees. A journey is not a list of all validations; unit tests cover those.
2. Find elements by test ID from the screen spec, or by role and name. Never by class, position or full text that may be translated.
3. Each test creates its own user and data through an API or seed function, with unique values. No test needs another test.
4. Wait for a visible result. `ai check` rejects fixed sleeps.
5. Control what is outside: fake payment, email and time where the product allows it.
6. Optional, web: mark at most 5 journeys with `@smoke` for a quick first run in phase 7, `ai test e2e --smoke`.
7. Read the spec against the code of the screen, because it will not run before phase 7. Then run `node .ai/core/scripts/ai.mjs check`.
8. Add the file to `docs/03-specs/traceability.md`.

## Repair a failing run

1. Read the trace, screenshot or log before you change anything.
2. Decide: product bug, wrong test, bad data or environment. A product bug gets a unit test and a fix in the product.
3. Fails only sometimes? Find the race: an action before the screen is ready, shared data, an animation, the server's start. Do not add a retry or a longer timeout as the solution.
4. Run only that spec again, then let CI run the suite.
