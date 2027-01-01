# Profile: web

**Use for** web apps and sites. Typical proposal: TypeScript, a mainstream framework (Next.js, Vite with React, SvelteKit, Nuxt), Vitest, Playwright, ESLint and Prettier or Biome. Choose the framework by the needs: search engines and server rendering, or an app behind a login.

## Commands

```yaml
stack:
  profiles: [web]
  tools:
    node: ">=22"
    pnpm: ">=9"
commands:
  lint: "pnpm exec eslint . --max-warnings 0"
  typecheck: "pnpm exec tsc --noEmit"
  test_affected: "pnpm exec vitest run --changed --passWithNoTests"
  test_full: "pnpm exec vitest run"
  coverage: "pnpm exec vitest run --coverage"
  e2e_web: "pnpm exec playwright test"
  e2e_smoke: "pnpm exec playwright test --grep @smoke"
  e2e_mobile: ""
  backup: ""                    # required as soon as migrate is set
  migrate: ""
  deploy: ""                    # see Production below
e2e_paths: [e2e]
coverage_report: coverage/lcov.info
coverage_paths:
  domain: [src/domain, src/services]
```

## Affected tests

- `vitest run --changed` selects tests by the import graph of uncommitted files. See https://vitest.dev/guide/cli
- Jest: `jest --onlyChanged --passWithNoTests`.
- Monorepo: let Turborepo or Nx select packages, then use the command above in each package.
- The selection cannot see files that are read at runtime (JSON, SQL). Import them, or list them in Vitest's `forceRerunTriggers`.

## Coverage

Vitest: `reporter: ['text', 'lcov']` and `include: ['src/domain/**', 'src/services/**']` under `test.coverage`. Without `include`, files that no test loads are missing from the report. See https://vitest.dev/guide/coverage

## Structure that keeps tests fast

Put rules into plain modules without React or framework imports. Use the `node` test environment for them and a DOM environment only for the few component tests.

## E2E

- Playwright, with `data-testid` from the screen specs (`getByTestId`).
- Run against a production build with a separate database or a seeded schema per worker.
- In CI install one browser first. Add others when the product needs them.
- Keep traces for failed runs: `trace: 'retain-on-failure'`.

## Production

Only the job `deploy` in `ci.yml` deploys. Most hosts deploy each push to `main` by themselves, before any test has finished: turn that off first.

- **Vercel:** in `vercel.json` set `"git": { "deploymentEnabled": false }`. Then:

  ```yaml
  deploy:
    - "npx vercel pull --yes --environment=production"
    - "npx vercel build --prod"
    - "npx vercel deploy --prebuilt --prod"
    - "node scripts/check-production.mjs"   # fails unless the new version answers
  ```

  Secrets: `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`. Add `vercel` to the development dependencies, so that its version is fixed. See https://vercel.com/docs/git/external-pipelines
- **Other hosts:** the same order. Look up how to turn off automatic deployment, and note the source in the stack ADR.
- **Database:** `backup` ends with an error when the copy is empty or cannot be stored, and stores it where only the owner has access. Check what the plan of the provider includes before you rely on its own backups.

## CI

Linux runner. Cache the package manager through `actions/setup-node`.
