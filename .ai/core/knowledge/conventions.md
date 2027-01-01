# Conventions for `.ai/`

- **Short rules, details on demand.** Root instructions stay under 150 lines and 16 KiB, a `SKILL.md` under 200 lines. Move details to `references/`.
- **A rule needs a reason and a check.** If a script, hook or CI step can enforce it, do that and keep the sentence short.
- **Skills:** verb first in the name, because some tools show only names. The description says what the skill does and "Use when ...", including words the owner would say.
- **Skills from elsewhere:** add one at a time, after a real need. Read every file first: a skill can contain commands. Keep it under 100 KB. Never copy a whole collection. Put it into `.ai/local/skills/` and note source and licence in its folder.
- **Provider-only features** belong into `.ai/adapters/<provider>/`, never into a neutral file.
- **A new provider** is one folder: `.ai/adapters/<provider>/adapter.mjs` returns a map of path to content. Then add its name to `providers`.
- **State files** are facts for the next agent, at most 60 lines, overwritten. History belongs to `.ai/state/log/`.
- **Names:** files in kebab-case, English. IDs: `US-001`, `S01`, `J1`, `CR-001`, `NFR-01`.
