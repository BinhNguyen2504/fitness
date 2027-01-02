# Handoff

- **From:** Claude Code, cloud · **To:** Codex · **At:** 2027-01-02 · **CI:** check the run of the latest commit on `main` with `ai ci status`.

## I was doing

Built the new look (CR-04, F-017 to F-020) and the two languages with one exercise name per language (CR-05, F-021). Then handed over G7-5 v1.1, round 2 of 3, which covers G7-5, G7-6 and G7-7 together. The owner asked to stop at this gate so that Codex can go on (“sau khi done giao diện, đến gate gần nhất thì ngưng để bàn giao cho codex”). No review agent has been started for this round.

## Exact next step

1. Run `python3 docs/tools/workflow.py status`. It must show G7-5 v1.1 as READY_FOR_REVIEW.
2. Start one new, independent review agent with the steps and the neutral brief in `docs/REVIEW-AGENT.md`. Change and push nothing on `main` until its commit is there, because `decide` needs HEAD to be the hand-over commit.
3. Changes requested: fix them and hand over v1.2, round 3, the last one. Needs the owner: stop and ask. Approved: G7 ends here. Do not start G8 without the owner.

## Open context

- **Every push to `main` releases the real app** on the production address, after `release-check` is green (`app/tools/wait-ci.mjs`).
- Waiting for the owner, no code needed: sign-in with the real account, real iPhone (R4, R5, NT-23, S03-24, S12-10), which must pass before the first real workout (CR-02 v1.4). F-006 and milestone 7 stay open until then. O-03 needs a qualified person.
- The owner has not read the English texts nor the Vietnamese exercise names one by one. Names came from my proposal in CR-05 and may be corrected by the owner.
- The sign-up, confirm e-mail and forgotten password screens in the approved pictures are previews only. Whether other people may use the app is an open question to the owner. It needs a change request, because of YC-34 and D01 section 7.
- Kept as known limits: G7-6-01 and G7-6-02 in `docs/qa/phan-6.md`, a lost file in the photo store in `docs/qa/phan-5.md`. E2E on GitHub last ran on 2027-01-01 (G7-7-02).
- `app/test/e2e.mjs` takes about 8 minutes with `JOBS=3` on 4 cores. CSS animations run on real time while the tests use a fake clock, so wait with `still()` before you measure a size.
- New texts go through `tr()` and need an entry in `app/src/en.ts`. New exercises need the `en` block. `app/test/i18n.test.ts` and `app/tools/check-library.mjs` fail otherwise.
- The claim on F-013 is left over from an earlier Codex session. The task is done.
- Not verified: Safari, VoiceOver, a real iPhone, sign-in and sync through the real Supabase project.
