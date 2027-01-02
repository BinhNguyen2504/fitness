# Templates

Copy a template to its target path, fill it in, delete the hints in `<!-- -->` and the example rows. Product documents are written in the language set in `languages.docs`. IDs, names and test IDs stay in English.

| Template | Target | Phase |
|---|---|---|
| `idea.md` | `docs/00-idea.md` | 0 |
| `prd.md`, `user-stories.md`, `nfr.md`, `glossary.md` | `docs/01-requirements/` | 1 |
| `flows.md`, `design-system.md`, `tokens.json` | `docs/02-design/` | 2 |
| `screen-spec.md` | `docs/03-specs/screens/S<nn>-<name>.md` | 3 |
| `messages.md`, `openapi.yaml`, `data-model.md`, `architecture.md`, `test-strategy.md`, `traceability.md`, `accessibility.md`, `i18n.md`, `analytics.md`, `security-privacy.md`, `environments.md`, `runbook.md` | `docs/03-specs/` | 3 |
| `adr.md` | `docs/adr/<nnnn>-<name>.md` | 4, any |
| `roadmap.md` | `docs/04-plan/roadmap.md` | 4 |
| `review-criteria.md` | `docs/05-release/review-criteria.md` | 5 to 7 |
| `milestone.md` | `docs/05-release/milestone-<n>.md` | 6 |
| `release.md` | `docs/05-release/v<x>.md` | 7, 8 |
| `final-review.md` | `docs/05-release/final-review.md` | 7 |
| `changelog.md` | `CHANGELOG.md` | 7, 8 |
| `change-request.md` | `docs/06-changes/CR-<nnn>-<name>.md` | any |
| `handoff.md`, `decision.md` | `.ai/state/handoff.md`, `.ai/state/decisions/` | any |
| `project/` | used by `ai new` | 0 |
