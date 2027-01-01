---
name: write-e2e-tests
description: Writes and repairs end-to-end tests for critical journeys with test IDs, isolated seeded data and no fixed waits. Use when a milestone closes, when a screen with E2E specs changes, or when an E2E run fails.
---

<!-- GENERATED - edit .ai/ instead, then run: node .ai/core/scripts/ai.mjs sync -->

# Write E2E tests

**When may they run?** Phases 0 to 5: write, do not run. Phase 6: only the web smoke suite, `ai test e2e --smoke`. Phase 7: full web suite once; mobile only after the owner confirmed that the product is done. Phase 8: in GitHub Actions. `ai test e2e` and the E2E workflow enforce this, also for a manual start. Details: `.ai/core/workflow/test-policy.md`.

## Write

1. Take the critical journeys from `docs/03-specs/test-strategy.md`. One journey is one test: what the user does, then what the user sees. A journey is not a list of all validations; unit tests cover those.
2. Find elements by test ID from the screen spec, or by role and name. Never by class, position or full text that may be translated.
3. Each test creates its own user and data through an API or seed function, with unique values. No test needs another test.
4. Wait for a visible result. `ai check` rejects fixed sleeps.
5. Control what is outside: fake payment, email and time where the product allows it.
6. Mark the most important journey of each milestone for the smoke suite, for example with `@smoke` in its title. At most 5 in the whole product: together they take less than 3 minutes.
7. Read the other specs against the code of the screen, because they will not run before phase 7. Then run `node .ai/core/scripts/ai.mjs check`.
8. Add the file to `docs/03-specs/traceability.md`.

## Repair a failing run

1. Read the trace, screenshot or log before you change anything.
2. Decide: product bug, wrong test, bad data or environment. A product bug gets a unit test and a fix in the product.
3. Fails only sometimes? Find the race: an action before the screen is ready, shared data, an animation, the server's start. Do not add a retry or a longer timeout as the solution.
4. Run only that spec again, then let CI run the suite.
