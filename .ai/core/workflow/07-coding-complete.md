# Phase 7: Experience, then quality

First the owner tries the product until it feels right. Only then it is tested and reviewed completely, **once**. **Skills:** `send-app-build`, `write-unit-tests`, `write-e2e-tests`, `final-review`. **Agent:** `test-engineer`.

**Entry:** all approved milestones are closed, no task is `todo` or `doing`, CI is green.

## Part 1: the experience

1. Go once through every story in the running product. Fix what would disturb the owner. Run no E2E yet.
2. Write `docs/05-release/v1.md` with `.ai/core/templates/release.md`: scope, decisions made without the owner, known problems.
3. Hand over in **one** message: how to open the product, a guide of at most 10 steps that covers all critical journeys, the decisions, known problems, and that it may hold only made-up data. Ask for **all** remarks in one list. Apps: send one build per platform with `send-app-build` first. The owner installs it from Telegram and builds nothing.
4. Turn every remark into a task, bug or change request, with `v1` in the milestone column of the backlog, and work through all of them without asking in between. Answer with one list: each remark, what was done, what is worth looking at again. Apps: one new build that contains all fixes.
5. **Repeat 3 and 4 as often as the owner likes,** each time only for what changed. Specs and criteria follow each change, as in phase 5. This is the time to change screens and flows: it costs the least now.
6. When the remarks end, ask one question: is the experience right, so that screens and flows stay as they are, and may the product be released as soon as its quality is proven? For apps say that the yes also starts mobile E2E. If `commands.deploy` is set, say that the release puts the product into production, and where.
7. **After an explicit yes:** write the date to `gates.product_done`. From this push on CI runs all unit tests with coverage. Until the yes, Part 2 is closed.

## Part 2: the quality

8. **All unit tests** with `ai run coverage`. Complete them with `write-unit-tests` for every rule, calculation, state change and everything that saves data, from the acceptance criteria and the hard cases of the specs, until the targets hold. An old test that no longer fits is corrected to the approved spec, never to a defect.
9. **E2E:** read the specs that were written along the way against the product as it is now, complete them with `write-e2e-tests`, then run them for the first time. Web: run the full suite once with `ai test e2e`. Sort the failures: product bug, wrong test, missing seed data. A product bug gets a unit test first. Then run only the failed specs, and the whole suite once more at the end, this time in GitHub Actions: `gh workflow run e2e.yml -f suite=web`. Apps: `ai test e2e --mobile`, or the mobile suite in GitHub Actions (not with `github_actions: build`).
10. Go through every story on each platform with empty data, bad input, failed writes, two devices. Check the quality requirements that no test covers: performance, offline, accessibility, privacy.
11. Fix what you find. Complete `docs/05-release/v1.md` with the E2E report and how to deploy and roll back. Start `CHANGELOG.md` with `.ai/core/templates/changelog.md`.
12. If the product is deployed, complete `docs/03-specs/runbook.md` and `docs/03-specs/environments.md`. Try the backup **and the restore** with test data, and write the date into the runbook. Check that the host does not deploy by itself from `main`.
13. **Final review:** the one independent review of the whole product, with the skill `final-review`, at most 3 rounds. Fix what it finds.

## Release

14. Did Part 2 change something that the owner can see? Show it first. A new wish about screens or flows waits for phase 8. If the owner does not want to wait, empty `gates.product_done` and go back to step 4.
15. Write the date to `gates.release` and set `phase: 8`. For a web product this push runs the full web suite in GitHub Actions and then deploys for the first time. Follow it, then open the product in production yourself.

**Outputs:** tests, `docs/05-release/v1.md` with the E2E report, `docs/05-release/final-review.md`, `CHANGELOG.md`

**Done when:** coverage holds, web E2E is green, mobile E2E is green or the owner postponed it in writing, and the final review approves the product or the owner accepted what is open.

**Gate: owner,** once, in step 6. From phase 8 web E2E runs in GitHub Actions on every push that changes the product.
