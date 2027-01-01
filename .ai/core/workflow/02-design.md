# Phase 2: Design

Agree on how the product looks and works before code exists. **Skills:** `create-design-system`, `build-ui-prototype`, `check-accessibility`. **Agent:** `ux-designer`.

**Entry:** `gates.requirements` has a date.

## Steps

1. **Information architecture and flows:** navigation, screen list with IDs (`S01`, `S02`, ...), and one flow per critical journey, including errors and the way back.
2. **Design system first.** Offer 2 or 3 visual directions with a recommendation. After the owner picks one, write tokens (colour, typography, spacing, radius, elevation, motion), then the common components with **all states**: default, hover, focus, pressed, disabled, loading, error, empty. Add dark mode if the requirements ask for it, and the iOS and Android conventions for apps.
3. **Clickable prototype** from these tokens and components only. It must run without a build step or account, use realistic data, and cover every critical journey. Mobile products use a phone-size viewport.
4. Check contrast, target sizes, focus order and text scaling with `check-accessibility`.
5. Open the prototype yourself and click through every flow before you show it.

Figma, Stitch and v0 can speed this up when they are enabled. The files below remain the source of truth.

**Outputs:** `docs/02-design/flows.md`, `docs/02-design/design-system.md`, `docs/02-design/tokens.json`, `docs/02-design/prototype/index.html`

**Done when:** each story that has a user interface can be clicked through, no screen uses a value outside the tokens, and the accessibility checks pass.

**Gate: owner.** Tell the owner how to open the prototype. After the yes: date in `gates.design`, `phase: 3`. `ai check` rejects a later phase without this date.
