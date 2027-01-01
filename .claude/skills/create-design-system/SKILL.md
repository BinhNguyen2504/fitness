---
name: create-design-system
description: Creates the design system before any screen - visual direction, design tokens, components with all states, dark mode and platform conventions. Use when starting phase 2, when a UI has no tokens yet, or when a new component is needed.
---

<!-- GENERATED - edit .ai/ instead, then run: node .ai/core/scripts/ai.mjs sync -->

# Create the design system

Outputs: `docs/02-design/design-system.md`, `docs/02-design/tokens.json`. Templates: `.ai/core/templates/design-system.md`, `.ai/core/templates/tokens.json`.

1. **Direction.** Offer 2 or 3 directions that fit the personas and the situation of use. For each: mood in one sentence, palette, type, one example component. Show them as one HTML page and recommend one. Avoid a generic look: a reason from the product must stand behind the choice.
2. **Tokens in two layers.** Raw values (`color.green.600`) and roles (`color.action.primary`). Components use roles only. Cover colour, typography, spacing, radius, elevation, motion. For dark mode change only the roles.
3. **Components.** List what the flows really need. For each: purpose, variants, sizes, **all states** (default, hover, focus, pressed, disabled, loading, error, empty), behaviour with long text, accessibility name and role.
4. **Platform rules.** For apps, note where iOS and Android differ: navigation, back gesture, dialogs, pickers, safe areas, system font scaling.
5. **Check:** text contrast 4.5:1, large text and controls 3:1, touch targets 44 pt on iOS and 48 dp on Android, focus always visible, no meaning by colour alone.

Compute contrast ratios instead of estimating them.

Later phases may add a component here first and use it afterwards. No screen introduces its own value.
