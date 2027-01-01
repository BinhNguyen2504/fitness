---
name: write-screen-specs
description: Specifies each screen - layout, components, states, validation, messages, test IDs and hard cases such as failed writes, concurrent edits, repeated taps and undo. Use when the prototype is approved, or before changing or adding a screen.
---

<!-- GENERATED - edit .ai/ instead, then run: node .ai/core/scripts/ai.mjs sync -->

# Write screen specs

One file per screen: `docs/03-specs/screens/S<nn>-<name>.md`. Template: `.ai/core/templates/screen-spec.md`.

1. Start from the approved prototype and the linked stories. Every acceptance criterion with a visible effect must appear in a spec.
2. **What the user can do here:** a complete list. Later changes compare against it, so that no function disappears by accident.
3. **States:** loading, empty, normal, error, offline, no permission. Say what each shows.
4. **Validation:** rule, when it is checked, message code from `docs/03-specs/messages.md`.
5. **Test IDs** in `kebab-case`, in inline code: `habit-save-button`. For repeated elements use a placeholder: `habit-item-{id}`. `ai check` compares E2E tests with these IDs.
6. **Hard cases.** Decide each one, do not leave it to the developer:

| Case | Decide |
|---|---|
| The save fails | what stays on the screen, how to try again, is input kept |
| The same data was changed elsewhere | who wins, what the user sees |
| Repeated taps on the action | how a second execution is prevented |
| Leaving with unsaved changes | ask, save or discard |
| Delete | undo or confirmation, for how long |
| Very long, very many, zero | wrapping, paging, empty state |
| The app is closed in the middle | what is there after the restart |

7. Name components exactly as in the design system. A missing component is added there first.
