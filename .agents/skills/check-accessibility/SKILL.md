---
name: check-accessibility
description: Checks design, prototype or built screens against WCAG 2.2 AA and platform rules - contrast, keyboard, screen reader, text size, touch targets, motion. Use when a design or screen is finished, before a design gate or release.
---

<!-- GENERATED - edit .ai/ instead, then run: node .ai/core/scripts/ai.mjs sync -->

# Check accessibility

Record results in `docs/03-specs/accessibility.md` (template `.ai/core/templates/accessibility.md`).

| Check | How |
|---|---|
| Contrast: text 4.5:1, large text and controls 3:1 | compute from the tokens, light and dark |
| Keyboard: everything reachable, logical order, visible focus, no trap | use the screen with the keyboard only |
| Names and roles for all controls, headings in order, errors linked to fields | read the accessibility tree, or a screen reader |
| Status changes are announced | add, delete, error, loading finished |
| Text at 200 % on the web, largest system size on phones | nothing is cut off or overlaps |
| Touch targets: 44 pt iOS, 48 dp Android, 24 px minimum on the web | measure |
| No meaning by colour, sound or gesture alone | look for the second cue |
| Reduced motion is respected | turn the system setting on |

Automatic tools find only a part of the problems. Do the keyboard and text size checks yourself.

Report each finding with the screen, the element, the effect on the user and the fix. Fix what blocks a user before the gate.
