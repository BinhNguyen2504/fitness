Antigravity reads permissions only from your own settings, not from the repository.
Without these rules it asks before each commit and push. Add them once:

App: Settings > Permissions > Tool permissions > Terminal commands
  Allow  git add
  Allow  git commit
  Allow  git pull --rebase
  Allow  regex:gh run (list|view|watch).*
  Allow  node .ai/core/scripts/ai.mjs
  Deny   regex:git push .*(--force|-f|--no-verify).*
  Deny   regex:git commit .*--no-verify.*

CLI: the same values as "command(...)" under permissions.allow and permissions.deny in its settings file.
Limit the rules to this project if the app offers it.
Source: https://antigravity.google/docs/permissions
