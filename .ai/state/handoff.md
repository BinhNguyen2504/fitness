# Handoff

- **From:** Claude Code, cloud · **At:** 2027-01-01 · **CI:** green at `b6f62e8`. Check the run of this commit first.

## I was doing

Closing milestone 6. The owner asked to stop here and hand over to Codex. F-005, F-015 and F-016 are done, reviewed and on `main`.

Done for the close, on the code of `b6f62e8`: full suites green (310/310 browser, 90/90 sync), the screens compared with the mockups, six pictures in `docs/05-release/screens/m6-*.png`, the lesson in `lessons-learned.md`, coverage 96.7 %. After that only tests moved: the skeleton tests are now in `app/test/body.test.ts`, unchanged, so that coverage takes seconds.

## Exact next step

1. Move `.ai/state/drafts/milestone-6.md` to `docs/05-release/milestone-6.md` and link it in `docs/README.md` next to milestone 5. Two cells are open: the smoke run and the CI link.
2. In `.ai/project.yaml` add one 3D journey to `e2e_smoke`, for example `cd app && node test/e2e.mjs 'G7-6 '` (5 seconds), and set `phase: 6`. Run `ai test e2e --smoke`, commit, `ai push`, wait for green.
3. Put the CI link into the milestone file, set `phase: 5` and `milestone: 7`, commit, push. Show the owner the pictures without waiting for an answer.
4. Then F-006.

## Drafts for F-006, in `.ai/state/drafts/`

- `f-006-storage-full.patch`: when the device is full, the app retries the download every 30 minutes at most, not every minute. With one browser case, which passed with the fix and failed without it, on the code of `5229402`. Not reviewed. `git apply --check` passes on this commit.
- `vercel.md`: the owner's steps for Vercel, meant for `docs/05-release/vercel.md`. The link to QA part 1, section 5.2, is not checked. Vercel's documentation does not say whether the Hobby plan has Deployment Checks.
- Delete each draft once it is used.

## Open context

- Ask the owner once, in one message with defaults: permission to run `app/supabase/photos.sql` on the real project, the two variables and Deployment Checks on Vercel, the first production publish, and the iPhone results R4, R5 and NT-23.
- Switch `app/vercel.json` from the trial build to `build:connected` only after both variables exist on Vercel, or the build fails. The owner allowed the move on 2026-12-30 once it is tested and safe.
- The trial and the real build use separate local databases. Sessions recorded in the trial do not move over. The owner was told.
- New or changed 3D moves go through the skill `build-exercise-3d`. `rig.js` must stay unchanged; the forearm lives in `app/src/three/forearm.ts`.
- After the recheck of F-016, three small fixes of its tools were not reviewed again. They have tests in `app/test/tools.test.ts`.
- Known, kept: in Skin The Cat about 25 % of the thigh skin enters the trunk for a moment.
- Known, P3: S10 open while another window resumes the session says that it was deleted. D05 has no text for this case.
- Not verified: Safari, VoiceOver, a real iPhone, the real Supabase project, Vercel.
