# STATE

Overwrite this file, do not append. At most 60 lines.

- **Phase:** 5 (implementation, G7), stage 1 of CR-06: build and let the owner try. No reviews, no long suites.
- **Milestone:** 7
- **Active task:** none. The owner tried the app and sent remarks (2027-01-02). The proposal is CR-07 v0.3, waiting for the owner's yes.
- **Blockers:** none for coding.
- **Last CI status:** see `ai ci status`. Until `gates.product_done` has a date CI checks only configuration, lint and types.
- **CI fix attempts:** 0 outstanding.

Turn and version: `docs/WORKFLOW.json` stays at G7-5 v1.1, `CHANGES_REQUESTED`, until `submit G8 v1.0`.

## Next actions

0. CR-07: do not change `app/` before the owner approves. Then `git apply .ai/state/drafts/cr-07-ui.patch` is the starting point (made on `dd27073`; `tsc` passes, unit tests pass except the two about English texts). Missing: English texts, and landscape and large text outside the workout screen. Workout screen sizes: `NOTCH=1 node .ai/state/drafts/cr-07-measure.mjs <dist> <out>`, also without NOTCH. New: shared filter `ui/Finder.tsx`, light in `stage.ts` and `body.ts`, all pictures rebuilt with `tools/images.mjs`. `Later` in `SignIn.tsx` is a preview only, leave it out.
1. Ask the owner to try the app and to send all remarks. Each remark becomes a task or a change request. Repeat until the owner says that the experience is right.
2. Then write the date into `gates.product_done` and start stage 2 of CR-06.

## Waits for the owner, no code needed

- Trying the app. Only sample data until stage 2 is finished.
- R4 and R5 on a real iPhone before the first real workout (CR-02 v1.4), then NT-23, S03-24, S12-10. Sign-in with the real account on the production address. F-006 stays open until then.
- Exercise names and the English texts: nobody has proofread them.
- May other people use the app? It needs a change request (YC-34, D01 section 7).
- O-03 needs a qualified person.
