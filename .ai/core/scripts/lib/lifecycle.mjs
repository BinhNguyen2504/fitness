import { cpSync, rmdirSync, rmSync } from 'node:fs';
import { at, capture, CLI, exists, git, readText, UserError, writeText } from './util.mjs';
import { BOILERPLATE_NAME, loadProject, PRODUCT_TYPES, TEST_WORKFLOWS } from './project.mjs';
import { catalogue } from './source.mjs';
import { sync } from './sync.mjs';

const split = (text) => text.split(',').map((item) => item.trim()).filter(Boolean);
export const TEMPLATES = '.ai/core/templates/project';

/** Reads and checks the options that describe a project. */
export function choices(args) {
  const { name } = args;
  if (!/^[a-z0-9][a-z0-9-]*$/.test(name ?? '') || name === BOILERPLATE_NAME) throw new UserError('--name needs lowercase letters, digits and hyphens, for example --name habit-tracker');
  const types = split(args.types ?? 'web');
  const providers = split(args.providers ?? 'claude,codex,antigravity');
  const mcp = split(args.mcp ?? 'context7,playwright');
  const known = (values, all, what) => { const bad = values.filter((value) => !all.includes(value)); if (bad.length) throw new UserError(`unknown ${what}: ${bad.join(', ')} (use ${all.join(', ')})`); };
  known(types, PRODUCT_TYPES, 'product type');
  known(mcp, Object.keys(catalogue()), 'MCP server');
  known(providers, providers.filter((p) => exists(`.ai/adapters/${p}/adapter.mjs`)), 'provider');
  if (!providers.length || !types.length) throw new UserError('--types and --providers must not be empty');
  // Tests cost most of the runner minutes, and only a product that is deployed needs them on GitHub.
  return { name, types, providers, mcp, actions: types.includes('web') ? 'full' : 'build', repo: loadProject().boilerplate?.repo ?? '' };
}

export function fillTemplate(file, { name, types, providers, mcp, actions, repo }) {
  const platforms = types.flatMap((type) => ({ web: ['web'], mobile: ['ios', 'android'], ios: ['ios'] })[type]);
  const values = { name, types: types.join(', '), platforms: [...new Set(platforms)].join(', '), providers: providers.join(', '), mcp: mcp.join(', '), actions, today: new Date().toLocaleDateString('sv-SE'), repo };
  return Object.entries(values).reduce((text, [key, value]) => text.replaceAll(`{{${key}}}`, value), readText(`${TEMPLATES}/${file}`));
}

/** Turns a fresh copy of the boilerplate into a new project. */
export async function newProject(args) {
  const current = loadProject();
  if (current.name !== BOILERPLATE_NAME && !args.force) throw new UserError(`this is already the project "${current.name}". "new" deletes docs/, .ai/local/ and .ai/state/. Use --force only if you want that`);
  const chosen = choices(args);
  const { name } = chosen;

  for (const path of ['docs', '.ai/local', '.ai/state', 'tests/boilerplate', '.github/workflows/os-matrix.yml']) rmSync(at(path), { recursive: true, force: true });
  if (chosen.actions === 'build') for (const workflow of TEST_WORKFLOWS) rmSync(at(`.github/workflows/${workflow}`), { force: true });
  try { rmdirSync(at('tests')); } catch { /* not empty or not there */ }
  cpSync(at(`${TEMPLATES}/local`), at('.ai/local'), { recursive: true });
  cpSync(at(`${TEMPLATES}/state`), at('.ai/state'), { recursive: true });
  writeText('.ai/project.yaml', fillTemplate('project.yaml', chosen));
  writeText('README.md', fillTemplate('README.md', chosen));
  writeText('.ai/state/STATE.md', fillTemplate('state/STATE.md', chosen));
  await sync();

  const origin = git('remote', 'get-url', 'origin').out;
  console.log(`new: project "${name}" is ready`);
  if (origin.includes(BOILERPLATE_NAME)) {
    // Keep product commits out of the boilerplate repository.
    git('remote', 'rename', 'origin', 'boilerplate');
    // Start with an empty history: the boilerplate's commits contain notes about other projects, and its
    // version tags would collide with the product's. Everything removed here still exists on the remote.
    if (git('merge-base', '--is-ancestor', 'HEAD', 'refs/remotes/boilerplate/main').ok) {
      const tags = git('tag', '--merged', 'HEAD').out.split('\n').filter(Boolean);
      if (tags.length) git('tag', '-d', ...tags);
      git('update-ref', '-d', 'HEAD');
    }
    console.log(`The boilerplate is now the remote "boilerplate". Create the project's own repository:\n  gh repo create ${name} --private --source . --remote origin`);
  }
  return 0;
}

export const CORE = ['.ai/core', '.ai/adapters', '.ai/VERSION', '.ai/README.md'];
const compare = (a, b) => a.localeCompare(b, 'en', { numeric: true });

/** Reads a remote without a password prompt. A private GitHub repository over HTTPS uses the login of the GitHub CLI. */
const remoteGit = (...args) => capture('git', ['-c', 'credential.https://github.com.helper=!gh auth git-credential', ...args], { env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } });

export function upgrade(args) {
  const project = loadProject();
  const version = readText('.ai/VERSION').trim();
  if (args.apply && git('status', '--porcelain').out) throw new UserError('commit or stash your work first: an upgrade must be a commit of its own');
  const remote = args.from ?? (git('remote', 'get-url', 'boilerplate').ok ? 'boilerplate' : project.boilerplate?.repo);
  if (!remote) throw new UserError('no source: set boilerplate.repo in .ai/project.yaml or pass --from <url or path>');

  const tags = remoteGit('ls-remote', '--tags', '--refs', remote, 'v*');
  if (!tags.ok) throw new UserError(`cannot read ${remote}: ${tags.err}\nIf the repository is private, sign in with "gh auth login", or pass --from <SSH address>.`);
  const names = tags.out.split('\n').map((line) => line.split('refs/tags/')[1]).filter((tag) => /^v\d+\.\d+\.\d+$/.test(tag ?? '')).sort(compare);
  const ref = args.ref ?? names.at(-1) ?? 'main';
  const fetchTree = (name) => { const got = remoteGit('fetch', '-q', '--no-tags', remote, /^v\d/.test(name) ? `refs/tags/${name}` : name); return got.ok ? git('rev-parse', 'FETCH_HEAD^{commit}').out : null; };

  const base = names.includes(`v${version}`) ? fetchTree(`v${version}`) : null;
  const target = fetchTree(ref);
  if (!target) throw new UserError(`cannot fetch ${ref} from ${remote}`);
  const next = git('show', `${target}:.ai/VERSION`).out.trim();
  // Git refuses to fetch from a shallow clone without an error, and every comparison would then be empty.
  if (!next) throw new UserError(`${ref} from ${remote} has no readable version. Is it a shallow clone? Run "git fetch --unshallow" there first`);
  console.log(`boilerplate ${version} -> ${next} (${ref})\n`);

  const changes = git('diff', '--stat=100', 'HEAD', target, '--', ...CORE).out;
  if (!changes) { console.log('nothing to upgrade'); return 0; }
  const notes = git('show', `${target}:.ai/core/CHANGELOG.md`).out.split(/^(?=## )/m).filter((part) => { const v = /^## (\d+\.\d+\.\d+)/.exec(part)?.[1]; return v && compare(v, version) > 0; });
  if (notes.length) console.log(`${notes.join('').trim()}\n`);
  console.log(changes);
  if (base) {
    const edited = git('diff', '--name-only', base, 'HEAD', '--', ...CORE).out;
    if (edited) console.log(`\nwarning: edited in this project and replaced by the upgrade. Move these changes to .ai/local/ first:\n${edited}`);
  }
  if (git('diff', '--quiet', base ?? 'HEAD', target, '--', '.github/workflows').code === 1) console.log(`\nnote: .github/workflows belongs to the project and is not changed. To compare: git diff HEAD ${target.slice(0, 7)} -- .github/workflows`);
  if (!args.apply) { console.log('\nThis was a preview. Run it again with --apply.'); return 0; }

  const steps = [git('rm', '-rq', '--ignore-unmatch', '--', ...CORE), git('checkout', target, '--', ...CORE)];
  const broken = steps.find((step) => !step.ok);
  if (broken) throw new UserError(`the upgrade failed: ${broken.err}\nReturn to the previous state with: git reset --hard HEAD`);
  // The new version must generate the files, so start the new script.
  const synced = capture(process.execPath, [CLI, 'sync']);
  console.log(`${synced.out}\n${synced.err}`.trim());
  if (!synced.ok) return 1;
  git('add', '-A', '--', ...CORE, ...JSON.parse(readText('.ai/generated.json')).files, '.ai/generated.json');
  console.log(`\nupgraded to ${next}. Run "node ${CLI} check", then commit: chore(ai): upgrade boilerplate to ${next}`);
  return 0;
}
