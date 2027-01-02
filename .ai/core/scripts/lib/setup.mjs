import { capture, exists, git, readText } from './util.mjs';
import { isApp, loadProject } from './project.mjs';
import { enabledServers } from './source.mjs';
import { sync } from './sync.mjs';

const HOOKS = '.ai/core/githooks';

export function installHooks(say = console.warn) {
  const current = git('config', 'core.hooksPath').out;
  if (current === HOOKS) return true;
  if (current) { say(`git hooks are not installed: core.hooksPath is already "${current}"`); return false; }
  if (git('config', 'core.hooksPath', HOOKS).ok) return true;
  say(`git hooks are not installed. Run: git config core.hooksPath ${HOOKS}`);
  return false;
}

export async function setup() {
  const installed = installHooks();
  await sync();
  console.log(`setup: git hooks ${installed ? 'installed' : 'NOT installed'}`);
  return installed ? 0 : 1;
}

const numbers = (version) => version.split('.').map(Number);
function atLeast(actual, wanted) {
  const [a, b] = [numbers(actual), numbers(wanted)];
  for (let i = 0; i < b.length; i++) if ((a[i] ?? 0) !== b[i]) return (a[i] ?? 0) > b[i];
  return true;
}

/** Tools print their version in different ways; the first number with a dot is the version in all supported ones. */
function versionOf(tool) {
  for (const flag of ['--version', 'version', '-version']) {
    const result = capture(tool, [flag], { shell: process.platform === 'win32', timeout: 30_000 });
    const version = /\d+(\.\d+)+/.exec(`${result.out}\n${result.err}`)?.[0];
    if (result.ok && version) return version;
  }
  return null;
}

export function doctor() {
  const project = loadProject();
  let failed = false;
  const line = (state, text) => { if (state === 'MISSING') failed = true; console.log(`${state.padEnd(8)}${text}`); };

  const tools = { git: '>=2.30', ...project.stack?.tools };
  for (const [tool, range] of Object.entries(tools)) {
    const wanted = String(range ?? '').replace(/^>=\s*/, '');
    const actual = tool === 'node' ? process.versions.node : versionOf(tool);
    if (!actual) line('MISSING', `${tool} (needs ${range || 'any version'})`);
    else line(!wanted || atLeast(actual, wanted) ? 'ok' : 'MISSING', `${tool} ${actual}${wanted ? ` (needs >= ${wanted})` : ''}`);
  }
  line(versionOf('gh') ? 'ok' : 'note', 'gh, used to follow GitHub Actions');

  const { servers, warnings } = enabledServers(project);
  for (const server of servers) {
    if (server.env) line(process.env[server.env] ? 'ok' : 'MISSING', `environment variable ${server.env} for MCP server ${server.name}`);
    else if (server.auth === 'oauth') line('note', `MCP server ${server.name} asks you to sign in on first use`);
  }
  // GitHub Actions usually sends the builds, and then only the secrets there count.
  if (isApp(project)) for (const name of ['TELEGRAM_BOT_TOKEN', 'TELEGRAM_CHAT_ID']) line(process.env[name] ? 'ok' : 'note', `environment variable ${name}, used to send app builds to the owner`);
  warnings.forEach((warning) => line('note', warning));
  line(git('config', 'core.hooksPath').out === HOOKS ? 'ok' : 'MISSING', 'git hooks (fix: node .ai/core/scripts/ai.mjs setup)');

  for (const provider of project.providers ?? []) {
    const file = `.ai/adapters/${provider}/doctor.md`;
    if (exists(file)) console.log(`\n${readText(file).trim()}`);
  }
  return failed ? 1 : 0;
}
