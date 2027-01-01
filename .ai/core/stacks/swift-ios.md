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
e2e_paths: [AppE2E]
coverage_report: Packages/Core/.build/debug/codecov/Core.json   # swift test --show-codecov-path
coverage_paths:
  domain: [Packages/Core/Sources/Core]
```

## Affected tests

`ai affected swift` reads `swift package describe`, follows target dependencies and runs `swift test --filter` for the test targets concerned. Several small targets make it effective; one large target makes it useless.

## E2E

- **XCUITest:** `accessibilityIdentifier("habit-save-button")` in SwiftUI, `app.buttons["habit-save-button"]` in the test. Wait with `waitForExistence`.
- **Maestro** when the same flows should also run on Android.

## CI

Linux runner with the official `swift` container image for packages. macOS runner for the app build and E2E: manual start (`workflow_dispatch`). Set `concurrency` so that an old macOS run is cancelled. Signing and TestFlight need the owner's Apple account; never put certificates into the repository.
