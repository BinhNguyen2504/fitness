---
name: send-app-build
description: Builds a mobile app and sends the file to the owner's phone through the Telegram bot, iOS without a signature because the owner signs it. Use when the owner has to run an app on a real phone - the test round of phase 7, a fix to look at again - or says "gửi bản build", "send the build".
---

<!-- GENERATED - edit .ai/ instead, then run: node .ai/core/scripts/ai.mjs sync -->

# Send an app build to the owner

The owner downloads the file in Telegram and installs it. **Never ask the owner to build, to use a cable or to open Xcode.**

## When

| Moment | Send? |
|---|---|
| Close of the first milestone with an app | once, to prove the way: build, bot, signature, installation. Say that it is not a test round and that nobody waits for an answer |
| Other tasks and milestones | no. You test in the simulator or emulator |
| Phase 7, handover | one build per platform, together with the test guide |
| Phase 7, after the remarks | one build with **all** fixes, not one per fix |
| Phase 8 | when a change can be judged only on a real phone, and before a store release |
| The owner asks for a build | yes |

## How

1. Raise the build number, so that the phone accepts it as an update and the owner can name the version. Commit, `ai push`, and wait until the run of this commit is green. With `github_actions: build` no run starts: the hook of the commit is enough while the owner tries the product, before a release `ai test full` must have passed on this code.
2. The build uses test data and test services, never production before the release. An installed app can be opened and read: no secret in it, only public keys.
3. Write the note in the owner's language: what is new, and at most 5 things to look at.
4. Build and send:
   - On GitHub, always possible: `gh workflow run app-build.yml -f platform=ios -f note="..."`, then follow it with `gh run watch`. iOS uses macOS minutes: stay within the budget in the stack ADR.
   - On this machine, if it has the tools and both variables: `node .ai/core/scripts/ai.mjs run build_ios`, then `node .ai/core/scripts/ai.mjs send-app ios --note "..."`. Change nothing in the product between the start of the build and the sending.
5. Tell the owner in the chat that the build is in Telegram, with its commit. Say it only after the command or the run succeeded.

A file above 50 MB cannot be sent by a bot. The workflow then sends a link to the run, and the file is there for 3 days. Make the next build smaller, see the stack profile.

## iOS: the owner signs

- Build **without** a signature. The owner signs the `.ipa` with a certificate of their own and installs it.
- Never ask for the certificate, its password or the profile, and never store them in the repository or in GitHub.
- The certificate decides which abilities work. Push notifications, iCloud, app groups, widgets, HealthKit and sign-in with Apple may fail in the owner's build although the code is right. Ask in phase 4 what the certificate allows, and write in the note what cannot be tried.
- Signing may change the bundle ID. Do not compare with a fixed ID in the code.

## Android: the same key every time

Android installs an update only if it has the same key as the installed app. Sign test builds with one test key that stays the same on every machine, and give them their own application ID that ends in `.test`. The key for the store is another one and never goes into the repository.

## When it does not work

- No bot yet, or a wrong chat: the owner sets it up once, see "Gửi bản build qua Telegram" in `.ai/README.md`. Only the owner handles the token. Never print it or ask for it in the chat.
- Until then give the owner the link to the run of `app-build.yml`, and go on.
