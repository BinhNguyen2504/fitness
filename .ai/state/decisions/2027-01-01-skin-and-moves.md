# G7-6: skin model and the moves of Upper 1

Decided by the developer while building F-005. Items marked * are shown to the owner in phase 7.

- **The skin replaces the anatomy mesh, the skeleton stays.** `app/tools/skin` wraps the old model in one closed surface and copies weights and muscle names to it. 360 KB instead of 774 KB, 51,756 triangles instead of 73,662.
- **Each vertex knows the nearest muscle and a deeper one.** A deep muscle is painted on the skin above it, as CR-03 asks.
- **Painting is smoothed over neighbouring vertices**, so the edge does not follow the triangles.
- \* **Xoay vai and dang vai use both arms at once**, each with one dumbbell. The plan says "3 kg mỗi tay".
- \* **Đẩy vai sits on a plain stool** without a back rest. The owner chose the seat, not its form.
- \* **Dang vai is seen from behind**, like the other shoulder moves.
- \* **Skin The Cat on rings is a second exercise in the library**, `Ring Skin The Cat`. The owner wants both, and results on bar and rings should not mix. Upper 1 keeps the bar.
- \* **Front Lever and Back Lever use the picture of the back muscles** until they have a model. They used the one of Skin The Cat, which now shows a movement that is not theirs.
- **The skin is cut open below the armpit and the thigh starts at the groin.** The old model stands with the arms against the trunk, so one closed surface joined them. `skin.py` cuts a slit up to the armpit and sets the weights at the shoulder and the hip itself.
- \* **Skin The Cat tucks hard only while the feet pass under the bar.** There the thighs press into the chest. A looser tuck sends the shins through the bar.
- \* **Passive Hang is seen from the front**, because its main muscle is the inner forearm.
- **Hands on the rings keep the grip of the bar.** The ring follows the hand.
- **No false grip, no wrist bend above 50 degrees** in hanging and dumbbell moves (G7-2-08). The head passes behind the bar (G7-2-09). A test measures both over the whole cycle of every move.
- **S04-3 toggles the circles once before its first picture.** Chromium keeps the raster of a circle from the time the body moved. The comparison is still exact.
- \* **Skin The Cat takes 11.2 seconds a cycle**, two more than planned, because its text says to go slowly. The keys are spaced by distance, so the body does not stop in the middle of the roll.
