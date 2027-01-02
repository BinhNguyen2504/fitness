#!/usr/bin/env node
// Single entry point for every provider and operating system. No dependencies.
import { parseArgs, UserError } from './lib/util.mjs';
import { YamlError } from './lib/yaml.mjs';

const HELP = `node .ai/core/scripts/ai.mjs <command>

  sync [--force]                    generate the provider files from .ai/
  check                             verify generated files, skills, state, gates, E2E rules and secrets
  setup                             install git hooks and sync (also the setup command for cloud agents)
  doctor                            check tools, environment variables (names only) and git hooks
  test <affected|full|e2e>          run the tests configured in .ai/project.yaml (e2e: --smoke, --mobile, -- <spec>)
  run <lint|typecheck|coverage|...> run another command from .ai/project.yaml
  affected <dart|swift> [folder]    run the unit tests that depend on the changed files
  claim [<task>] [--as <tool>]      reserve a task, so that no other copy starts it; --release, --take, or list all
  push                              rebase on origin/main and push to main; never forces, takes no arguments
  ci <status|watch|logs>            follow GitHub Actions for the newest commit on main
  deploy                            backup, migrate and deploy to production; runs only in GitHub Actions
  send-app <android|ios> --note "..." send a finished app build to the owner's Telegram chat
  new --name <name> [--types web,mobile,ios] [--providers ...] [--mcp ...]
                                    turn a fresh copy of the boilerplate into a project
  adopt <folder> --name <name> [--types ...] [--providers ...] [--mcp ...] [--apply]
                                    preview or bring the boilerplate into a project that already has code
  upgrade [--ref v1.2.0] [--apply]  preview or apply a newer boilerplate version
`;

const commands = {
  sync: async (args) => { await (await import('./lib/sync.mjs')).sync({ force: args.force }); return 0; },
  check: async () => ((await (await import('./lib/check.mjs')).check()) ? 0 : 1),
  setup: async () => (await import('./lib/setup.mjs')).setup(),
  doctor: async () => (await import('./lib/setup.mjs')).doctor(),
  test: async (args) => (await import('./lib/run.mjs')).runTests(args._, args),
  run: async (args) => {
    const { APP_COMMANDS, COMMANDS } = await import('./lib/project.mjs');
    const allowed = [...COMMANDS.filter((name) => !name.startsWith('e2e')), ...APP_COMMANDS];
    if (!allowed.includes(args._[0])) throw new UserError(`usage: run <${allowed.join('|')}>`);
    const { runCommand, runCoverage } = await import('./lib/run.mjs');
    if (APP_COMMANDS.includes(args._[0])) return (await import('./lib/send-app.mjs')).buildApp(args._[0].slice('build_'.length), args.rest);
    return args._[0] === 'coverage' ? runCoverage(args.rest) : runCommand(args._[0], args.rest);
  },
  affected: async (args) => (await import('./lib/affected.mjs')).runAffected(args._),
  claim: async (args) => (await import('./lib/claim.mjs')).claim(args._, args),
  push: async () => (await import('./lib/push.mjs')).push(),
  deploy: async (args) => (await import('./lib/deploy.mjs')).deploy(args),
  'send-app': async (args) => (await import('./lib/send-app.mjs')).sendApp(args._, args),
  ci: async (args) => (await import('./lib/ci.mjs')).ci(args._, args),
  new: async (args) => (await import('./lib/lifecycle.mjs')).newProject(args),
  adopt: async (args) => (await import('./lib/adopt.mjs')).adopt(args._, args),
  upgrade: async (args) => (await import('./lib/lifecycle.mjs')).upgrade(args),
  hook: async (args) => (await import('./lib/hooks.mjs')).hook(args._, args),
};

const [name, ...rest] = process.argv.slice(2);
try {
  // Providers allow "push" by its prefix, so an argument must never change what it does.
  if (name === 'push' && rest.length) throw new UserError('push takes no arguments');
  if (!Object.hasOwn(commands, name ?? '')) {
    console.log(HELP);
    process.exitCode = name === undefined || name === 'help' || name === '--help' ? 0 : 1;
  } else process.exitCode = await commands[name](parseArgs(rest, ['force', 'apply', 'mobile', 'smoke', 'take', 'release']));
} catch (error) {
  if (!(error instanceof UserError || error instanceof YamlError)) throw error;
  console.error(`error: ${error.message}`);
  process.exitCode = 1;
}
