---
name: write-api-spec
description: Writes the OpenAPI specification with schemas, errors, permissions, paging and safe retries, consistent with the data model and screens. Use when the product has a backend and an endpoint is new, unclear or changed.
---

<!-- GENERATED - edit .ai/ instead, then run: node .ai/core/scripts/ai.mjs sync -->

# Write the API spec

Output: `docs/03-specs/openapi.yaml` (OpenAPI 3.1). Starting point: `.ai/core/templates/openapi.yaml`.

1. List what the screens need to read and write. Design operations from that, not one set of CRUD endpoints per table.
2. For each operation: summary, story ID (`x-stories`), who may call it, request and response schemas with examples, all errors.
3. **One error format** for all operations: `code`, `message`, optional `fields`. Codes match `docs/03-specs/messages.md`.
4. **Writes:** say what happens when the same request arrives twice. Creating operations accept an idempotency key or a client-made ID.
5. **Concurrent edits:** updates carry a version and answer 409 when it is old, unless the screen spec says that the last write wins.
6. Lists: cursor paging, a maximum size, a stable order.
7. Times in UTC (ISO 8601). Money as integer minor units with a currency. A calendar date without time is a date, not a timestamp.
8. Never return internal errors, other users' data, or whether an email address exists.

If the product talks to a hosted service directly (for example Supabase or Firebase), describe the queries, functions and rules in the same way in `docs/03-specs/api.md`, and say so in the architecture overview.

Check that the file is valid with an OpenAPI linter, and that names equal the data model and glossary.
