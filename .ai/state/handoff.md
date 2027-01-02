# Handoff

- **From:** Codex Cloud · **To:** next developer · **At:** 2027-01-02 08:02 UTC · **CI:** green at review commit `1d86d85` ([run 53269561262](https://github.com/BinhNguyen2504/fitness/actions/runs/53269561262)). Check the latest run on `main` with `ai ci status`.

## I was doing

Claude built the new look (CR-04, F-017 to F-020) and the two languages with one exercise name per language (CR-05, F-021). Codex ran the independent review of G7-5 v1.1, round 2, covering G7-5 through G7-7, and pushed the reviewer's exact commit `1d86d85`. The result is `CHANGES_REQUESTED`. The owner asked to stop at this gate. No product fixes for round 3 have started.

## Exact next step

1. Read `docs/reviews/G7-5-v1.1-r2-3c23e3901d8a.md` and `docs/HANDOFF.md`. Reproduce G7-5-03 first using S03 at 320×568 and 34 px root text, then fix the action layout and cover both languages. Address the other findings by their reproduction steps in the report.
2. Verify the fixes and follow the report's limits when rerunning E2E and sync. Write the evidence, commit the changes, and submit G7-5 v1.2 as round 3, the last round of this cycle. Keep G7-5 through G7-7 together.
3. After the next independent decision, stop at the end of G7. G8 requires the owner's direction.

## Open context

- **Every push to `main` releases the real app** on the production address, after `release-check` is green (`app/tools/wait-ci.mjs`).
- The review reproduced one P1 (workout action clipped), three P2 issues (custom group label, chart, week count), and one P3 (missing home week strip). The full suites and retries still leave 12 E2E and 16 sync cases unconfirmed. Both 250-sequence fuzz runs passed. Use the review report for exact numbers, cases, and limits.
- Waiting for the owner, no code needed: sign-in with the real account, real iPhone (R4, R5, NT-23, S03-24, S12-10), which must pass before the first real workout (CR-02 v1.4). F-006 and milestone 7 stay open until then. O-03 needs a qualified person.
- The owner has yet to read the English texts and Vietnamese exercise names one by one. Claude proposed the names in CR-05 and the owner may correct them.
- The sign-up, confirm e-mail and forgotten password screens in the approved pictures are previews only. Whether other people may use the app is an open question to the owner. It needs a change request, because of YC-34 and D01 section 7.
- Kept as known limits: G7-6-01 and G7-6-02 in `docs/qa/phan-6.md`, a lost file in the photo store in `docs/qa/phan-5.md`. E2E on GitHub last ran on 2027-01-01 (G7-7-02).
- `app/test/e2e.mjs` takes about 8 minutes with `JOBS=3` on 4 cores. CSS animations run on real time while the tests use a fake clock, so wait with `still()` before you measure a size.
- New texts go through `tr()` and need an entry in `app/src/en.ts`. New exercises need the `en` block. `app/test/i18n.test.ts` and `app/tools/check-library.mjs` fail otherwise.
- The claim on F-013 is left over from an earlier Codex session. The task is done.
- Not verified: Safari, VoiceOver, a real iPhone, sign-in and sync through the real Supabase project.
