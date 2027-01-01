---
name: kickoff
description: Starts a new product from a raw idea - names the project, configures .ai/project.yaml and writes docs/00-idea.md. Use when the owner describes a new product idea, says "kickoff", or the project is still in phase 0.
---

<!-- GENERATED - edit .ai/ instead, then run: node .ai/core/scripts/ai.mjs sync -->

# Kickoff

Follow `.ai/core/workflow/00-kickoff.md`. This skill adds how to do it well.

1. Read the idea. Derive a short name, product types and platforms. A phone app without a stated platform means `mobile`; "iPhone only" means `ios`.
2. Ask only if the name or the product type cannot be derived. Everything else belongs to phase 1.
3. If the project still has the boilerplate's name, run:
   `node .ai/core/scripts/ai.mjs new --name <name> --types <types from step 1> --mcp <servers that a later phase will use, or "">`
   Add `--providers` only if the owner named the AI tools. Otherwise all are prepared.
   This deletes `docs/`, `.ai/local/` and `.ai/state/` of the boilerplate copy. The script refuses for a project that already has its own name. Do not use `--force`.
4. If no repository exists for the project, offer the `gh repo create` command that the script printed. Creating it needs the owner's yes.
5. Write `docs/00-idea.md` from `.ai/core/templates/idea.md`. Quote the owner's own words, then add your understanding in one paragraph.
6. Update `.ai/state/STATE.md`, set `phase: 1` in both files, commit, `ai push`.
7. Continue with `elicit-requirements` in the same session. Phase 0 has no gate.

Do not propose features, a design or a stack yet.
