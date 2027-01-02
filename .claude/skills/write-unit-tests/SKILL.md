---
name: write-unit-tests
description: Writes fast unit tests for business logic, data transformations, state and validation together with the code. Use when implementing or fixing behaviour, or when coverage of domain code is below target.
---

<!-- GENERATED - edit .ai/ instead, then run: node .ai/core/scripts/ai.mjs sync -->

# Write unit tests

**How many?** While the product is being built: a few simple ones per feature, for its rules and its saved data, and run only those. Complete coverage comes in phase 7, after the owner said that the product is done, and with each change after v1.

- **Test** rules, calculations, state changes, parsing, validation, error handling. **Skip** pure layout, framework behaviour and generated code.
- Derive cases from the acceptance criteria and the hard cases in the spec: normal, boundary, invalid, failure of a dependency, the same action twice.
- See the test fail once for the right reason. For a bug, write the failing test first.
- Test names say the behaviour: "keeps the streak when the user completes the habit late on the same day".
- One reason to fail per test. Compare real results, not calls to mocks.
- Replace only what is slow or outside the process: network, clock, random, storage. Pass time and IDs in from outside instead of patching globals.
- No sleeps, no real network, no dependence on order, on the current date or on the time zone of the machine. For date logic test at least two time zones and a daylight saving change.
- A single test takes milliseconds. Slow integration tests get their own suite, outside `test_affected`.

Run `node .ai/core/scripts/ai.mjs test affected`. When the full suite runs: `.ai/core/workflow/test-policy.md`.

If code is hard to test, move the logic out of the screen, controller or handler into a plain function. Do not test through the user interface what a function can prove.
