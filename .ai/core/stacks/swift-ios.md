# Profile: Swift / SwiftUI for iOS

**Use for** products only for Apple platforms, or ones that depend on widgets, watch, HealthKit or the newest system design.

## Decide this first: where does the code compile?

Cloud agents and cheap CI runners are Linux. SwiftUI, UIKit and most Apple frameworks compile only on macOS. Therefore:

1. **Put logic into Swift packages** that import only Foundation (`Packages/Core`). They build and test on Linux at every push.
2. The app target stays thin: views, system frameworks, wiring.
3. **macOS builds** run by manual start and at least once per milestone. Agree on a monthly minute budget with the owner and write it into the stack ADR.
4. Work that no Mac has compiled is a blocker in `.ai/state/STATE.md`. It is not done.
5. A local Mac with Xcode is the better place for tasks on views. Mark such tasks in the backlog with "needs macOS".

## Commands

```yaml
stack:
  profiles: [swift-ios]
  tools:
    swift: ">=6.0"          # set the version you scaffold with
commands:
  lint: "swift format lint --strict --recursive Packages App"
  typecheck: "swift build --package-path Packages/Core"
  test_affected: "node .ai/core/scripts/ai.mjs affected swift Packages/Core"
  test_full: "swift test --package-path Packages/Core"
  coverage: "swift test --package-path Packages/Core --enable-code-coverage"
  e2e_web: ""
  e2e_mobile: "xcodebuild test -scheme AppE2E -destination 'platform=iOS Simulator,name=iPhone 17'"
  build_ios: "rm -rf build/ipa && xcodebuild build -scheme App -configuration Release -destination generic/platform=iOS -derivedDataPath build/ios CODE_SIGNING_ALLOWED=NO && mkdir -p build/ipa/Payload && cp -R build/ios/Build/Products/Release-iphoneos/App.app build/ipa/Payload/ && cd build/ipa && zip -qry app.ipa Payload"
app_files:
  ios: build/ipa/app.ipa
e2e_paths: [AppE2E]
coverage_report: Packages/Core/.build/debug/codecov/Core.json   # swift test --show-codecov-path
coverage_paths:
  domain: [Packages/Core/Sources/Core]
```

Add `/build/` to `.gitignore`: `build_ios` writes there, and the pre-commit hook stops when build files are in the way.

## Affected tests

`ai affected swift` reads `swift package describe`, follows target dependencies and runs `swift test --filter` for the test targets concerned. Several small targets make it effective; one large target makes it useless.

## E2E

- **XCUITest:** `accessibilityIdentifier("habit-save-button")` in SwiftUI, `app.buttons["habit-save-button"]` in the test. Wait with `waitForExistence`.
- **Maestro** when the same flows should also run on Android.

## CI

The default is `github_actions: build`: GitHub only builds the app on a macOS runner (`app-build.yml`, manual start), and all tests run on a developer machine. The packages test on Linux too, XCUITest needs a Mac. Measured on a real app: 27 to 42 seconds to build for the simulator, 3 to 9 minutes for the UI tests on one device. `build_ios` does not compile the XCUITest target. On a Mac, `xcodebuild build-for-testing` does it without running a test, so that the specs still compile in phase 7. With `github_actions: full` use the official `swift` container image on a Linux runner for the packages. The build for the owner has no signature: see the skill `send-app-build`. TestFlight and the store need the owner's Apple account; never put certificates into the repository.
