# Handoff

- **From:** Codex Cloud · **At:** 2027-01-01 · **CI:** `b917830` failed workflow validation. The cancellation guard is fixed in the following commit. Check the run of the latest commit on `main`.

## I was doing

Closed milestone 6 on `main`. The phase 6 run `53147087158` passed coverage and smoke, including WebGL with the existing G7-6 case. The milestone file links to it and has six screenshots.

Prepared the repo part of F-006. The new `release-check` job waits for E2E when CI schedules it. The precache fix uses a longer backoff on a storage quota failure and keeps the usual delay on network-only errors. `app/test/update.test.mjs` reproduces the quota case before the fix and covers both paths after it. Both builds passed locally with test configuration. An independent task review caught planner errors being masked, then rechecked the fix. The backlog marks F-006 blocked on the real release and device checks.

## Exact next step

1. Once authenticated access is available, claim F-006 again and follow `docs/05-release/vercel.md`. The owner authorized running `app/supabase/photos.sql` if the photo bucket is missing. Start by checking `storage.buckets` and the photo policies and verifying the production variables and `release-check` on a trial Vercel deployment.
2. Once the conditions are met and the owner approves publishing, change `app/vercel.json` to `build:connected` and `dist`. Record the checks in `docs/qa/phan-7.md` and close F-006.
3. Hand over G7-5 to G7-7 as one review. Do not submit before G7-7 is built.

## Open context

- GitHub reports an active Vercel integration for project `fitness`, and the linked trial at `https://fitness-nine-pink.vercel.app` responds. The session could not inspect the authenticated dashboards, confirm Hobby availability of Deployment Checks, or check the actual promotion of its address.
- Supabase and Vercel plugins are not installed in this session. Both were suggested on 2026-12-30. The previous handoff reported that the real `schema.sql` matched and the real project had no data. This run did not verify that again or execute `photos.sql`.
- The owner allowed moving to the connected build on 2026-12-30 once tested and safe. Confirm the requirements and the first production release before changing the build. R4, R5, NT-23 need the owner on an iPhone. O-03 still needs a qualified reviewer.
- The trial and the real build use separate local databases. Sessions recorded in the trial do not move over. The owner was told.
- New or changed 3D moves go through the skill `build-exercise-3d`. `rig.js` must stay unchanged; the forearm lives in `app/src/three/forearm.ts`.
- After the recheck of F-016, three small fixes of its tools were not reviewed again. They have tests in `app/test/tools.test.ts`.
- Known, kept: in Skin The Cat about 25 % of the thigh skin enters the trunk for a moment.
- Known, P3: S10 open while another window resumes the session says that it was deleted. D05 has no text for this case.
- Not verified: Safari, VoiceOver, a real iPhone, the real Supabase project, Vercel.
