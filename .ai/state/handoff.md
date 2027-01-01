# Handoff

- **From:** Codex Cloud · **To:** Claude Code · **At:** 2027-01-01 14:17 UTC · **CI:** green at `ca233f7` ([run 53149059188](https://github.com/BinhNguyen2504/fitness/actions/runs/53149059188)). Check the run of the latest commit on `main`.

## I was doing

Closed milestone 6 on `main`. The phase 6 run `53147087158` passed coverage and smoke, including WebGL with the existing G7-6 case. The milestone file links to it and has six screenshots.

Prepared the repo part of F-006 at `b917830` and fixed a workflow syntax error at `ca233f7`. The new `release-check` job waits for E2E when CI schedules it. The job passed on `main` with E2E skipped as expected in phase 5. The precache fix uses a longer backoff on a storage quota failure and keeps the usual delay on network-only errors. `app/test/update.test.mjs` reproduces the quota case before the fix and covers both paths after it. Both builds passed locally with test configuration. The backlog marks F-006 blocked on real deployment and device checks. There is no remote claim for it.

## Exact next step

1. Check authenticated access to the Supabase and Vercel projects from the Claude session. When available, run `node .ai/core/scripts/ai.mjs claim F-006`, then inspect `storage.buckets` for `id = 'photos'` and read the photo policies. The owner authorized running `app/supabase/photos.sql` if the bucket is absent. Verify that the bucket is private and the policies scope reads and inserts to the owning account.
2. Follow `docs/05-release/vercel.md`. Verify both named production variables and that `release-check` for the exact SHA holds the installation address on the prior build until CI passes. When the release conditions are confirmed, change `app/vercel.json` to `npm run build:connected` and output `dist`. Record real deployment and iPhone outcomes in `docs/qa/phan-7.md` before closing F-006.
3. The next gate is G7-5 and the developer has the turn. Submit G7-5 through G7-7 together once G7-7 is built, then stop at the end of G7.

## Open context

- GitHub reports an active Vercel integration for project `fitness`. The public trial at `https://fitness-nine-pink.vercel.app` responds and its service worker includes the quota fix. Codex Cloud could not inspect the authenticated dashboards, confirm Hobby availability of Deployment Checks, or verify actual promotion of the address. Vercel still builds the trial.
- The owner authorized access to Supabase and Vercel and running `photos.sql` if the bucket is missing on 2027-01-01. Codex Cloud had no workspace connections to these services. The previous handoff reported that the real database matched `schema.sql` and was empty. Codex did not reverify it or run the migration.
- The owner allowed moving to the connected build on 2026-12-30 once tested and safe. Confirm the requirements and the first production release before changing the build. R4, R5, NT-23 need the owner on an iPhone. O-03 still needs a qualified reviewer.
- The trial and the real build use separate local databases. Sessions recorded in the trial do not move over. The owner was told.
- New or changed 3D moves go through the skill `build-exercise-3d`. `rig.js` must stay unchanged; the forearm lives in `app/src/three/forearm.ts`.
- After the recheck of F-016, three small fixes of its tools were not reviewed again. They have tests in `app/test/tools.test.ts`.
- Known, kept: in Skin The Cat about 25 % of the thigh skin enters the trunk for a moment.
- Known, P3: S10 open while another window resumes the session says that it was deleted. D05 has no text for this case.
- Not verified: Safari, VoiceOver, a real iPhone, the real Supabase project, Vercel.
