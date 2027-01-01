## Codex only

- Run `git add`, `git commit -m`, `git pull --rebase`, `ai setup`, `ai push` and `ai ci ...` each **alone in its own shell call**, with `ai` written out as `node .ai/core/scripts/ai.mjs`. No other command, heredoc, `&&`, pipe, redirection, variable or wildcard in the same call. Only then do the rules in `.codex/rules/` run them outside the sandbox. `git push origin main` is not allowed: use `ai push`.
- `Operation not permitted` on `.git`: run the command again alone. If it still fails, the project is probably not trusted, so its rules, agents and MCP servers are not loaded. Tell the owner to trust the folder, and do not work around it.
- Use the agents in `.codex/agents/` where a workflow file or skill names one, first of all `reviewer`.
- If you see only skill names, read the skill's `SKILL.md` in `.agents/skills/` before you use it. The phase table above says which skill belongs to which phase.
