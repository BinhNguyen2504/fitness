# Generic lessons

Rules that every project inherits. Project-specific evidence stays in `.ai/local/knowledge/lessons-learned.md`.
The `retro` skill proposes new entries. `ai check` fails when an "Enforced by" path is missing.
Paths starting with `core/` or `state/` are inside `.ai/`.

| ID | Rule | Why | Enforced by |
|---|---|---|---|
| L01 | Affected unit tests per commit, full unit tests per push, E2E only where the test policy says | A full browser suite on every push turned 3-minute feedback into about an hour | `core/workflow/test-policy.md`, `core/githooks/pre-commit`, `.github/workflows/ci.yml`, `.github/workflows/e2e.yml` |
| L02 | A screen change updates its E2E specs in the same commit | Specs that nobody runs go stale silently | `core/skills/update-traceability-matrix/SKILL.md`, `core/skills/analyze-change-impact/SKILL.md`, `core/scripts/ai.mjs` |
| L03 | E2E uses test IDs or roles, seeded data and no fixed sleep | Class selectors and timing made runs fail at random | `core/templates/screen-spec.md`, `core/skills/write-e2e-tests/SKILL.md`, `core/scripts/ai.mjs` |
| L04 | List what a screen can do before changing it | Redesigns silently dropped features | `core/workflow/change-request.md`, `core/templates/change-request.md` |
| L05 | Approved design system and prototype before code | A UI built without them was rebuilt completely | `core/workflow/02-design.md`, `core/scripts/ai.mjs` |
| L06 | One shared workflow, upgraded from the boilerplate | It was invented again for each project | `core/workflow/00-kickoff.md`, `core/scripts/ai.mjs` |
| L07 | Project state is in the repository from the first commit | Chat history does not move between machines or providers | `core/instructions.md`, `core/skills/handoff/SKILL.md` |
| L08 | State files are short and overwritten | Appended handover files became too long to read | `core/scripts/ai.mjs`, `core/skills/handoff/SKILL.md` |
| L09 | Provider files are generated, never edited | Hand-made copies drifted apart | `core/scripts/ai.mjs`, `core/githooks/pre-commit`, `.github/workflows/ci.yml` |
| L10 | A task is done when its CI run is green | Red or missing runs went unnoticed | `core/workflow/git-policy.md`, `.github/workflows/ci.yml` |
| L11 | Plan iOS runner needs before coding | Cloud agents run Linux, and macOS minutes are limited | `core/stacks/swift-ios.md`, `core/skills/select-tech-stack/SKILL.md` |
| L12 | Conventional Commits, checked when committing | Vague messages made the history useless | `core/githooks/commit-msg`, `core/workflow/git-policy.md` |
| L13 | Specs cover concurrent edits, failed writes, repeated taps and undo | Review kept finding data loss that no spec described | `core/templates/screen-spec.md`, `core/skills/review-code-changes/SKILL.md` |
| L14 | Merged agent branches are deleted automatically | Some cloud agents cannot delete branches | `.github/workflows/cleanup-agent-branches.yml` |
| L15 | Tool versions are declared once and checked | Instructions carried workarounds for one machine | `core/scripts/ai.mjs` |
| L16 | Add outside skills one at a time, within a size limit | Large packs were copied in and mostly unused | `core/scripts/ai.mjs`, `core/knowledge/conventions.md` |
| L17 | CI compares with the last green run, never with the last push | A cancelled run hid code from E2E, and a later push of documents made CI green | `core/scripts/lib/ci.mjs`, `.github/workflows/ci.yml` |
| L18 | Only a tested commit reaches production, after a backup, and a revert is deployed like any change | Hosts deploy each push before a test has finished | `core/workflow/08-maintenance.md`, `core/scripts/lib/deploy.mjs`, `.github/workflows/ci.yml` |
| L19 | An approval date is not evidence of work | Phases could be entered without documents and milestones closed with open tasks | `core/scripts/lib/project.mjs`, `core/scripts/lib/check.mjs` |
| L20 | Reserve a task before starting it | Two agents could build the same task | `core/scripts/lib/claim.mjs`, `core/workflow/05-implementation.md` |
| L21 | For an app without a web part, GitHub only builds and the tests run on a developer machine | UI tests took most of the macOS minutes of the month, and the build about 30 seconds of each run | `core/workflow/test-policy.md`, `core/scripts/lib/check.mjs`, `.github/workflows/app-build.yml` |
| L22 | Tests and review criteria are written along the way, and run once for the finished product | Screens and flows changed after a part was tested and reviewed, so the same part was tested and reviewed again | `core/workflow/test-policy.md`, `core/workflow/07-coding-complete.md`, `core/skills/final-review/SKILL.md`, `core/scripts/lib/project.mjs` |
