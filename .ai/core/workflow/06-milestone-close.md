# Phase 6: Milestone close

Show the milestone, learn from it and go on with the next one. **Skills:** `milestone-close`, `retro`.

**Entry:** every task of the milestone is `done`, CI is green.

Nothing is run or reviewed here beyond the unit tests of each feature: `.ai/core/workflow/test-policy.md`.

## Steps

1. Apps: start `app-build.yml` by hand once per milestone, for iOS on a macOS runner, with `send=false`. Only the first milestone with an app sends its build to the owner (`send-app-build`, one run without `send=false`): it proves the bot, the signature and the installation early. Code that no machine has built is a blocker in `STATE.md`, not "done".
2. **Use the product once** as the owner would, along the journeys of this milestone. Fix what would disturb somebody who tries it. Note the rest.
3. **Compare with the design.** Open each screen of this milestone next to the same screen of the approved prototype, at the same size, in light and dark if both exist. Fix every difference, or note why the spec or a change request asks for it. A difference that you keep goes into the milestone file.
4. **Take 3 to 6 screenshots** of the real product with realistic data and no personal data, save them in `docs/05-release/screens/` (at most 300 KB each) and show them in the milestone file. `ai check` looks for them. No screen in this milestone, or no machine that can show it: write `<!-- no screens: reason -->`.
5. Look through the E2E specs and `docs/05-release/review-criteria.md`: does each critical journey and each feature of this milestone have its entry, as it is built **now**? Add what is missing. Do not run them.
6. Run `retro`: add lessons, each with a file that enforces it.
7. Write `docs/05-release/milestone-<n>.md`: what works now, how to try it, screenshots, known problems, what nobody has tried or verified. Phase 7 builds on this list.
8. Refine the tasks of the next milestone in the backlog.

**Outputs:** `docs/05-release/milestone-<n>.md`, `.ai/local/knowledge/lessons-learned.md`

**Gate:** none when the next number is in `gates.milestones`. Tell the owner in one or two lines what is finished, **show the screenshots**, and say how to open the product if they like to try it. Say that no answer is needed. Do not ask, do not wait. Set `milestone` and `phase: 5`, and continue at once. A remark that arrives later goes through the `change` skill, before the next task. After the last milestone: `phase: 7`. Only a milestone that was not in the approved plan needs the `gate` skill.
