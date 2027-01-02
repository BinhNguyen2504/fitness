---
name: review-code-changes
description: Reviews a change against its spec for correctness, data loss, security and missing tests, in one pass and one recheck. Use when a fix of phase 7 or a task after v1 is ready to commit, or when the owner asks for a review.
---

<!-- GENERATED - edit .ai/ instead, then run: node .ai/core/scripts/ai.mjs sync -->

# Review a change

Review the diff through the `reviewer` agent, before the commit, **from phase 7 on, after the owner said that the product is done**. While screens and flows still change (phases 5 and 6) no task is reviewed. If your environment has no agents, go through the same list yourself and tell the owner that it was a self-review. Compare `git status` before and after: a reviewer changes no files. Read the linked stories and specs first.

**Look for, in this order**
1. Behaviour that differs from the spec, or that the spec does not decide.
2. **Data loss:** failed writes, edits on two devices, repeated taps, undo, closing the app in the middle, migrations.
3. Security: missing permission checks, data of other users, input that is trusted, secrets, personal data in logs.
4. Functions of a changed screen that disappeared: compare with "What the user can do here" in its spec.
5. Missing or weak tests, changed test IDs without changed E2E specs.
6. A screen that looks or behaves differently from the approved prototype, values outside the design tokens, duplicated components, unnecessary complexity.

**Report** only what you can explain with a concrete case: file and line, what happens, how to fix it. Three levels:
- **Must fix:** wrong behaviour, data loss, security.
- **Should fix:** a likely problem soon.
- **Note:** optional. Never blocks.

**Limit:** one full pass, then one recheck of the fixes. If a "must fix" is still open after the recheck, do not start another round. The spec is unclear: correct it, choose the solution that loses no data, and note the decision in `.ai/state/decisions/`.

Findings go into the chat or the commit body. Do not commit review reports: the only one in the repository is that of `final-review`, once, before the release.
