---
name: review-code-changes
description: Reviews a change against its spec for correctness, data loss, security and missing tests, in one pass and one recheck. Use when a task is ready to commit, or when the owner asks for a review.
---

<!-- GENERATED - edit .ai/ instead, then run: node .ai/core/scripts/ai.mjs sync -->

# Review a change

Review the diff through the `reviewer` agent, before the commit of each task. If your environment has no agents, go through the same list yourself and tell the owner that it was a self-review. Compare `git status` before and after: a reviewer changes no files. Read the linked stories and specs first.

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

**Limit:** one full pass, then one recheck of the fixes. If a "must fix" is still open after the recheck, do not start another round. The spec is unclear: correct it, then follow step 6 of `.ai/core/workflow/05-implementation.md`.

Findings go into the chat or the commit body. Do not commit review reports.
