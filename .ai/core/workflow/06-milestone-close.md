# Phase 6: Milestone close

Prove the milestone, learn from it and go on with the next one. **Skills:** `milestone-close`, `write-e2e-tests`, `retro`. **Agents:** `test-engineer`, `reviewer`.

**Entry:** every task of the milestone is `done`, CI is green.

## Steps

1. Run `ai run coverage`: full unit tests with coverage. Close gaps in domain and service code until the targets hold.
2. **Write** the E2E specs for the milestone's critical journeys. `ai check` verifies their test IDs. Add the **one** most important journey of the milestone to the smoke selection, at most 5 in total.
3. **Web: run only the smoke suite,** `ai test e2e --smoke`. CI runs it too while `phase` is 6. It finds early that the parts do not work together, and that E2E works in GitHub Actions at all. The other specs wait for phase 7.
4. Apps with iOS code: start the macOS build by hand once per milestone. Code that no machine has built is a blocker in `STATE.md`, not "done".
5. **You are the tester.** Run the product and go through every acceptance criterion of this milestone as a user would, plus the critical journeys of earlier milestones. Fix what fails now.
6. **Compare with the design.** Open each screen of this milestone next to the same screen of the approved prototype, at the same size, in light and dark if both exist. Look at layout, components, text, states and spacing. Fix every difference, or note why the spec asks for it. A difference that you keep goes into the milestone file.
7. **Take 3 to 6 screenshots** of the real product with realistic data and no personal data, save them in `docs/05-release/screens/` (at most 300 KB each) and show them in the milestone file. `ai check` looks for them. No screen in this milestone, or no machine that can show it: write `<!-- no screens: reason -->`.
8. Run `retro`: add lessons, each with a file that enforces it.
9. Write `docs/05-release/milestone-<n>.md`: what works now, how to try it, what you tried, screenshots, coverage, known gaps. It is a record, not a request to test.
10. Refine the tasks of the next milestone in the backlog.

**Outputs:** E2E specs, `docs/05-release/milestone-<n>.md`, `.ai/local/knowledge/lessons-learned.md`

**Gate:** none when the next number is in `gates.milestones`. First the run with `phase: 6` must be green: it checks coverage and runs the smoke suite. Tell the owner in one or two lines what is finished and **show the screenshots**. Say that no answer is needed: the owner only speaks up when something looks wrong. Do not ask, do not wait. Set `milestone` and `phase: 5`, and continue at once. A remark that arrives later goes through the `change` skill, before the next task. After the last milestone: `phase: 7`. Only a milestone that was not in the approved plan needs the `gate` skill.
