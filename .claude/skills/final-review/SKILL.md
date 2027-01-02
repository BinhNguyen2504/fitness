---
name: final-review
description: Runs the one independent review of the whole product, after the owner said that it is done and before the release - a fresh reviewer, a separate copy, a neutral brief, at most three rounds. Use when gates.product_done has a date and the product is not released, or when the owner asks for an independent review.
---

<!-- GENERATED - edit .ai/ instead, then run: node .ai/core/scripts/ai.mjs sync -->

# Final independent review

There is **one** independent review, at the end. Screens and flows may change until the owner says that the product is done, and a review of something that changes again is wasted. Do not start one at a gate, a task or a milestone. What is done along the way is the preparation: each feature adds its criteria and its records.

## Before you start

1. `gates.product_done` has a date, no task is `todo` or `doing`, coverage and E2E are green at the newest commit. Apps: mobile E2E too, or the owner postponed it.
2. The records are complete. They are all that the reviewer knows:

   | Record | Shows |
   |---|---|
   | `docs/01-requirements/`, `docs/03-specs/` with the traceability matrix | what was approved, in its **current** version |
   | `docs/05-release/review-criteria.md` | what must be checked, written feature by feature |
   | `docs/06-changes/`, `.ai/state/decisions/` | what changed after the approval, why, and who decided |
   | `docs/05-release/milestone-<n>.md` | what was tested, what was not, and known gaps |
   | `docs/05-release/v1.md` | E2E report, the owner's remarks, known problems |

   Correct what is outdated, in one commit. Never change a specification to fit a defect.

## Keep it independent

- **A new reviewer for each round,** without this chat. Best is the other provider, because the same model misses the same things. Otherwise a new session or a new agent that does not inherit the conversation. Not the `reviewer` role: it may only read, and this reviewer runs the product.
- **A separate copy:** a fresh clone outside the project folder, with its packages installed. The reviewer works only there, with test data and test services.
- **A neutral brief.** No hints about what was fixed, what you trust or what you expect.
- Change nothing on `main` until the result is there.

```text
You are the independent reviewer of this product. You did not build it.
Round <n> of 3. Commit: <full SHA>. Work only in this copy: <path>. How to run it: <commands, limits of this machine>.
1. Read AGENTS.md, .ai/core/skills/final-review/SKILL.md, .ai/core/skills/review-code-changes/SKILL.md, then the records that the first one names. What the developer wrote there is a claim to check, not evidence.
2. Run the tests yourself and check every entry of docs/05-release/review-criteria.md. The list is the minimum, not the limit: then use the product like its users and try cases that no test covers: failed writes, two devices or windows, repeated taps, undo, closing in the middle, no network, large text, small screen, data of another user.
3. From round 2 on: check each finding of the round before, then everything that changed since that commit.
4. Change no product code, no specification and no older result. Write your result into docs/05-release/final-review.md with .ai/core/templates/final-review.md, newest round last, and make exactly one commit. Do not push.
Every result is equally welcome. Decide by evidence. Return: the result, the commit, the findings, and what you could not check.
```

## The result

- Levels as in `review-code-changes`. Only a "must fix" stands in the way of `approved`. Each finding has steps to reproduce it and the document it contradicts.
- The last `<!-- result: ... -->` line of the file counts: `approved`, `changes requested`, or `accepted by the owner: <reason>`. `ai check` refuses phase 8 without the first or the last one.

## Afterwards

1. Look only at the form of the reviewer's commit: one commit on top of the reviewed one, only the result file, no secret, no personal data. Do not change a word. Push it unchanged, with `ai setup` and `ai push` in that copy.
2. **Changes requested:** reproduce each finding, then make it a task with `v1` in the milestone column. A bug starts with a failing test. Fix every "must fix", and a "should fix" unless you write down why not. Then start the next round.
3. **Still a "must fix" after round 3, or a question that only the owner can answer:** stop and show the owner the finding and the choices. Write `accepted by the owner: <reason>` only after an explicit yes.
4. A fix that the owner can see: show it before the release.
5. **Approved:** go on with the release in `.ai/core/workflow/07-coding-complete.md`. A change after this that is not one of its fixes needs a round for that change.
