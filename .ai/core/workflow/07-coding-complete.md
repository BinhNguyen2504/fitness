# Phase 7: Coding complete

Run the full E2E suite for the first time, then let the owner test the finished product **once**. **Skill:** `write-e2e-tests`. **Agent:** `test-engineer`.

**Entry:** all approved milestones are closed, no task is `todo` or `doing`, CI is green.

## Before the owner tests

1. **Web:** run the full suite once with `ai test e2e`. Sort the failures: product bug, wrong test, missing seed data. Fix product bugs with a unit test first. Then run only the failed specs, and the whole suite once more at the end, this time in GitHub Actions: `gh workflow run e2e.yml -f suite=web`.
2. Go through every story yourself in the running product, also those without E2E: on each platform, with empty data, with bad input and after a failed write. Mobile E2E does not run yet, so do this in the simulator or emulator.
3. Check the quality requirements that no test covers: performance, offline, accessibility, privacy.
4. Fix what you find. Do not hand over a product with a known "must fix".
5. Write `docs/05-release/v1.md` with `.ai/core/templates/release.md`: scope, E2E report, decisions made without the owner, known problems, how to deploy and roll back. Start `CHANGELOG.md` with `.ai/core/templates/changelog.md`.
6. If the product is deployed, complete `docs/03-specs/runbook.md` and `docs/03-specs/environments.md`. Try the backup **and the restore** with test data, and write the date into the runbook. Check that the host does not deploy by itself from `main`.

## One test round

7. Hand over in **one** message: how to open the product, a test guide of at most 10 steps that covers all critical journeys, the decisions from step 5, known problems. Ask for **all** remarks in one list.
8. Turn every remark into a task, bug or change request, with `v1` in the milestone column of the backlog, and work through all of them without asking in between. Bugs get a unit test. Run E2E for what changed, and the full web suite once at the end.
9. Answer with one list: each remark, what was done, and only the steps worth looking at again. Never ask the owner to repeat the whole guide.

## Finish

10. Ask one question: is the product done and may it be released? For apps say that the yes also starts mobile E2E. If `commands.deploy` is set, say that the yes puts the product into production, and where. If the owner has no remarks in step 7, ask it there.
11. **After an explicit yes:** write the date to `gates.product_done`. Apps: run `ai test e2e --mobile`, or start the mobile suite in GitHub Actions, and fix until it is green. Until the yes this step is open, not skipped.
12. Write the date to `gates.release` and set `phase: 8`. This push runs the full web suite in GitHub Actions and then deploys for the first time. Follow it, then open the product in production yourself. If mobile E2E led to a change that the owner can see, tell the owner first.

**Outputs:** `docs/05-release/v1.md` with the E2E report, `CHANGELOG.md`

**Done when:** web E2E is green, and mobile E2E is green or the owner postponed it in writing.

**Gate: owner,** once, in step 10. From phase 8 web E2E runs in GitHub Actions on every push that changes the product.
