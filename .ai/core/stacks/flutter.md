# Profile: Flutter

**Use for** iOS and Android from one code base. Flutter also builds web apps; prefer the web profile for a site that needs search engines, small downloads or a native browser feel. For web + mobile compare two options: one Flutter code base, or web + Flutter with a shared API.

## Commands

```yaml
stack:
  profiles: [flutter]
  tools:
    flutter: ">=3.0"        # set the version you scaffold with
commands:
  lint: "dart format --output=none --set-exit-if-changed ."
  typecheck: "flutter analyze"
  test_affected: "node .ai/core/scripts/ai.mjs affected dart ."
  test_full: "flutter test"
  coverage: "flutter test --coverage"
  e2e_web: ""
  e2e_mobile: "maestro test .maestro"
e2e_paths: [.maestro]
coverage_report: coverage/lcov.info
coverage_paths:
  domain: [lib/domain, lib/services]
```

If the app is in a folder, use `affected dart <folder>` and prefix the other commands with `cd <folder> &&`. The report then is `<folder>/coverage/lcov.info`, and its paths still start with `lib/`. Files that no test imports are missing from the report, so compare it with the folder.

## Affected tests

`flutter test` cannot select by change. `ai affected dart` follows `import`, `export` and `part` from the changed files to the tests. A changed `pubspec.yaml` selects all tests. It does not see assets or generated code whose source changed: run the generator first.

## Structure that keeps tests fast

Keep rules in `lib/domain/` without Flutter imports. State management in its own classes, tested without widgets. Few widget tests, for complex interaction only.

## E2E

- **Maestro** (default proposal): YAML flows against a real build. Test IDs come from `Semantics(identifier: 'habit-save-button')`. https://docs.maestro.dev
- **Patrol** or `integration_test`: tests in Dart, better when you need to control the app's inside. https://patrol.leancode.co , https://docs.flutter.dev/testing/integration-tests
- Mobile E2E runs only by hand and after the owner's confirmation.

## CI

- Unit tests and Android builds: Linux runner.
- Android emulator: Linux runner with KVM. iOS build and simulator: macOS runner, by manual start or once per milestone.
- Cloud agents usually do not have Flutter. Install it in the environment's setup script, or let CI be the check and say so.
