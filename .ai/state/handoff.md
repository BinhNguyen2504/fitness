# Handoff

Overwrite this file. Written 2027-01-02.

## Where the work stands

Stage 1 of CR-06: build, show, change. The five faults of review round 2 (G7-5-03 to G7-5-07) are fixed on `main` as F-022 to F-026. There is no round 3: the next review is the single one of the whole product, G8, after the owner says that the experience is right.

## Next steps

1. Read `docs/changes/CR-06-trai-nghiem-truoc.md` and `.ai/state/STATE.md`.
2. Take the owner's remarks after trying the app. Each one becomes a task, or a change request if it changes an approved specification.
3. With each change: simple unit test, browser case in `app/test/` (written, not run), line in `docs/05-release/review-criteria.md`, and a look at the changed screen before the push.
4. After the owner's explicit yes: date in `gates.product_done`, then stage 2 of CR-06. Run everything, fix, `submit G8 v1.0`.

## Not verified

- The long browser, sync, sign-in and fuzz suites have not run on the code after `1d86d85`. In round 2 the reviewer's machine left 12 browser and 16 sync cases unconfirmed.
- Real iPhone, Safari, VoiceOver, R4, R5, NT-23, O-03, real account, two devices and photos through the real Supabase.

## Known limits

- A group name that the user types exactly like a sample name (“Core”) is still translated: the data cannot tell them apart.
- 3D: in Skin the Cat the thigh sinks into the chest for a moment; the skin of the armpit is flat with raised arms.
