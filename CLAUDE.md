<!-- GENERATED - edit .ai/ instead, then run: node .ai/core/scripts/ai.mjs sync -->

@AGENTS.md

## Claude Code only

- Use the subagents in `.claude/agents/` for work that needs its own context: `reviewer`, `product-analyst`, `ux-designer`, `architect`, `developer` and `test-engineer` as the workflow file says.
- Do not store project facts in Claude's own memory. Write them to `.ai/state/` or `.ai/local/`.
- In the cloud you start on a `claude/*` branch and cannot delete it. Land the work with the steps in `.ai/core/workflow/git-policy.md`; a workflow removes the branch later.
