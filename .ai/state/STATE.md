# STATE

Overwrite this file, do not append. At most 60 lines.

- **Phase:** 5 (implementation, G7), stage 1 of CR-06: build and let the owner try. No reviews, no long suites.
- **Milestone:** 7
- **Active task:** F-022 to F-026, the visible faults found in round 2.
- **Blockers:** none for coding.
- **Last CI status:** see `ai ci status`. Until `gates.product_done` has a date CI checks only configuration, lint and types.
- **CI fix attempts:** 0 outstanding.

Turn and version: `docs/WORKFLOW.json` stays at G7-5 v1.1, `CHANGES_REQUESTED`, until `submit G8 v1.0`.

## Next actions

1. F-022 to F-026. Look at each changed screen, then push. Every push to `main` changes the app on the production address.
2. Ask the owner to try the app and to send all remarks. Each remark becomes a task or a change request. Repeat until the owner says that the experience is right.
3. Then write the date into `gates.product_done` and start stage 2 of CR-06.

## Waits for the owner, no code needed

- Trying the app. Only sample data until stage 2 is finished.
- R4 and R5 on a real iPhone before the first real workout (CR-02 v1.4), then NT-23, S03-24, S12-10. Sign-in with the real account on the production address. F-006 stays open until then.
- Exercise names and the English texts: nobody has proofread them.
- May other people use the app? It needs a change request (YC-34, D01 section 7).
- O-03 needs a qualified person.
