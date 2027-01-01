# Phase 0: Kickoff

Turn the raw idea into a configured project. **Skill:** `kickoff`. **Agent:** `product-analyst`.

**Entry:** a fresh copy of the boilerplate, or `phase: 0` in `.ai/project.yaml`.

## Steps

1. If `name` is still `ai-product-boilerplate`, run `ai new --name <name> --types <...> --providers <...> --mcp <...>`. Derive the values from the idea; ask only if the name or product type is unclear.
2. Write the idea in the owner's words, plus your one-paragraph understanding, to `docs/00-idea.md` (template `.ai/core/templates/idea.md`).
3. Check `product_types`, `platforms`, `languages` and `mcp.enabled` in `.ai/project.yaml`. Enable only servers that a later phase will use. No phase needs an MCP server.
4. Run `ai setup`, then `ai doctor`. Report missing tools in one line; do not stop for them.
5. Make sure that `origin` is the project's own repository, not the boilerplate. Creating a repository needs the owner's yes.

**Outputs:** `docs/00-idea.md`, `.ai/project.yaml`, `.ai/state/STATE.md`

**Done when:** `ai check` passes, and the idea file states who the product is for and which problem it solves.

**Gate:** none. Set `phase: 1` in `.ai/project.yaml` and `STATE.md`, commit, push, continue.
