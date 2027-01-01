---
name: build-ui-prototype
description: Builds a runnable, clickable HTML prototype of all critical flows from the design tokens, in a phone-size viewport for mobile products. Use when the design system exists and the owner must see and approve the flows before specification.
---

<!-- GENERATED - edit .ai/ instead, then run: node .ai/core/scripts/ai.mjs sync -->

# Build the prototype

Output: `docs/02-design/prototype/`, opened through `index.html`.

- It must open with a double click: no build step, no server, no account, no network. Plain HTML, CSS and JavaScript is the default. React is fine if the script is stored in the folder.
- Generate CSS variables from `docs/02-design/tokens.json`. No other values.
- Every screen from `docs/02-design/flows.md` with its ID. Every critical journey can be clicked from start to end, and back.
- Realistic data in the product's language. Include one long name, an empty list and a large number.
- Show the states: a small panel outside the product area switches between normal, empty, loading, error and offline.
- Mobile products: a 390 x 844 frame, plus 360 wide for Android. Web: check 390, 768 and 1280 wide.
- Keep data in memory. The prototype is thrown away: do not design an architecture and do not copy its code into the product.

**Before you show it:** click through every flow in a browser (some browser tools refuse `file:` addresses: then serve the folder on `localhost` for the check), look at screenshots at each size, and check the console for errors. Tell the owner how to open it, which flows to try, and which 2 or 3 decisions you want feedback on.

Stitch, v0 or Figma may help with drafts if they are enabled. Bring the result back to these tokens and files.
