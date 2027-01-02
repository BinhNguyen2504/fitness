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
  build_android: "flutter build apk --release --flavor owner --target-platform android-arm64"
  build_ios: "rm -rf build/ipa && flutter build ios --release --no-codesign && mkdir -p build/ipa/Payload && cp -R build/ios/iphoneos/Runner.app build/ipa/Payload/ && cd build/ipa && zip -qry app.ipa Payload"
app_files:
  android: build/app/outputs/flutter-apk/app-owner-release.apk
  ios: build/ipa/app.ipa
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

## Builds for the owner

See the skill `send-app-build`. `android-arm64` alone keeps the file far below the 50 MB of Telegram. A new Flutter app signs release builds with the debug key of the machine, and each GitHub runner creates another one. So create one key for test builds (`keytool`), keep it in the project as `android/app/test.keystore` (Flutter's `android/.gitignore` leaves out `*.keystore`, so add an exception for this one file), and use it for a build flavor `owner` whose application ID ends in `.test`, next to a flavor `store`. Gradle refuses flavor names that start with `test`. With flavors every Android build names one. Add `/android/build/` to `.gitignore`: Gradle writes reports there.

## CI

- Unit tests and Android builds: Linux runner.
- Android emulator: Linux runner with KVM. iOS build: macOS runner, by manual start or once per milestone. With `github_actions: build`, the default without a web part, GitHub runs neither emulator nor simulator: that happens on a developer machine.
- Cloud agents usually do not have Flutter. Install it in the environment's setup script, or let CI be the check and say so.
