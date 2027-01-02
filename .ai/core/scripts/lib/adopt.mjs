// Brings the boilerplate into a project that already has code. The preview does the real work in a temporary copy,
// so the list it shows is what happens, not a guess.
import { chmodSync, cpSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, rmdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, posix, resolve } from 'node:path';
import { at, capture, CLI, exists, lf, readText, UserError } from './util.mjs';
import { BOILERPLATE_NAME, loadProject, TEST_WORKFLOWS } from './project.mjs';
import { choices, CORE, fillTemplate, TEMPLATES } from './lifecycle.mjs';
import { ADOPTED, OWNED } from './sync.mjs';

const SKILLS = ['.agents/skills', '.claude/skills'];
const INSTRUCTIONS = ['AGENTS.md', 'CLAUDE.md'];
// Files that sync writes at a fixed place. Other files in these folders, such as .claude/commands/, stay where they are.
const SETTINGS = ['.mcp.json', '.claude/settings.json', '.codex/config.toml', '.codex/hooks.json', '.agents/hooks.json', '.agents/environment.json', '.agents/mcp_config.json'];
const WORKFLOWS = ['ci.yml', 'e2e.yml', 'app-build.yml', 'cleanup-agent-branches.yml', 'land-agent-branch.yml'];
const APPENDED = ['.gitignore', '.gitattributes', '.env.example'];
const [FILE_LINK, SUBMODULE] = ['120000', '160000'];
const WRITTEN = ['.ai', ...OWNED, ...INSTRUCTIONS, ...SETTINGS, ...WORKFLOWS.map((name) => `.github/workflows/${name}`), ...APPENDED];
const BACK = 'To go back: git stash -u';

const under = (file, folder) => file === folder || file.startsWith(`${folder}/`);
const shorten = (files) => `${files.slice(0, 5).join(', ')}${files.length > 5 ? ` and ${files.length - 5} more` : ''}`;
const gitIn = (root) => (...args) => capture('git', ['-c', 'core.quotePath=false', ...args], { cwd: root });

export async function adopt([folder], args) {
  if (loadProject().name !== BOILERPLATE_NAME) throw new UserError(`run "adopt" from a copy of the boilerplate: node <boilerplate>/${CLI} adopt <folder of the project> --name <name>`);
  if (!folder) throw new UserError('usage: adopt <folder of the project> --name <name> [--types ...] [--providers ...] [--mcp ...] [--apply]');
  const chosen = choices(args);
  const target = resolve(folder);
  const git = gitIn(target);
  const prefix = existsSync(target) ? git('rev-parse', '--show-prefix') : { ok: false };
  if (!prefix.ok) throw new UserError(`${folder} is not a git repository`);
  if (prefix.out) throw new UserError(`${folder} is inside a repository: name its top folder`);
  if (existsSync(join(target, '.ai'))) throw new UserError(`${folder} already has .ai/. For a newer version, run "upgrade" there. If an adoption stopped half way: git stash -u`);
  if (!git('rev-parse', '--verify', 'HEAD').ok) throw new UserError(`${folder} has no commit yet. For a new product use "new"`);
  const index = readIndex(target);
  refuseOddPlaces(index);
  const hidden = hiddenFiles(target, index);
  const hooksPath = git('config', 'core.hooksPath').out;
  const dirty = Boolean(git('status', '--porcelain').out);
  if (args.apply && hidden.length) throw new UserError(`git has no copy of these files, and they are where generated files will be: ${shorten(hidden)}. Move them away first`);
  if (args.apply && dirty) throw new UserError(`commit or stash the work in ${folder} first: this must be a commit of its own`);

  if (args.apply) {
    try { report(convert(target, chosen, hooksPath)); } catch (error) { throw new UserError(`the adoption stopped half way: ${error.message}\n${BACK}`); }
    console.log(`\nDone in ${target}, nothing is committed. Go on there with .ai/core/workflow/adopt.md. ${BACK}`);
    return 0;
  }
  const temp = mkdtempSync(join(tmpdir(), 'ai-adopt-'));
  try {
    const copy = join(temp, 'copy');
    const clone = capture('git', ['clone', '-q', '--shared', '--no-tags', target, copy]);
    if (!clone.ok) throw new UserError(`cannot copy ${folder}: ${clone.err}`);
    console.log(`Preview for ${basename(target)}. Nothing in it was changed.\n`);
    const result = convert(copy, chosen, hooksPath);
    if (dirty) result.notes.unshift('some changes are not committed: this preview shows the last commit, and --apply will refuse');
    if (hidden.length) result.notes.unshift(`git has no copy of ${shorten(hidden)}, and generated files will be there: move them away first, or --apply will refuse`);
    report(result);
    console.log('\nThis was a preview. Run it again with --apply.');
  } finally { rmSync(temp, { recursive: true, force: true, maxRetries: 3 }); }
  return 0;
}

/** Path and mode of everything that git tracks. Only these files are read: an ignored file may hold a secret. */
function readIndex(root) {
  return new Map(gitIn(root)('ls-files', '-s', '-z').out.split('\0').filter(Boolean).map((line) => [line.slice(line.indexOf('\t') + 1), line.slice(0, 6)]));
}

/** Generated files would be written through a linked folder, maybe to a place outside the project. */
function refuseOddPlaces(index) {
  for (const [file, mode] of index) {
    const inTheWay = WRITTEN.some((place) => under(place, file));
    if (mode === SUBMODULE && (inTheWay || OWNED.some((folder) => under(file, folder)))) throw new UserError(`${file} is a git submodule. Replace it with normal files first`);
    if (mode === FILE_LINK && inTheWay && ![...SKILLS, ...SETTINGS, ...INSTRUCTIONS].includes(file)) throw new UserError(`${file} is a link. Replace it with a real file or folder first`);
  }
}

function hiddenFiles(root, index) {
  // A link that git ignores can lead out of the project, and git lists nothing behind it.
  const places = new Set(WRITTEN.flatMap((place) => place.split('/').map((_, i, parts) => parts.slice(0, i + 1).join('/'))));
  const links = [...places].filter((place) => !index.has(place) && lstatSync(join(root, place), { throwIfNoEntry: false })?.isSymbolicLink());
  const fixed = [...INSTRUCTIONS, ...SETTINGS].filter((file) => existsSync(join(root, file)) && !index.has(file));
  const folders = OWNED.filter((folder) => !index.has(folder) && !links.some((link) => under(folder, link)));
  const loose = !folders.length ? [] : gitIn(root)('ls-files', '-o', '--', ...folders.map((folder) => `${folder}/`)).out.split('\n');
  return [...new Set([...links, ...fixed, ...loose.filter((file) => file && basename(file) !== '.DS_Store')])];
}

/** Changes the project in `root` and returns what happened. */
function convert(root, chosen, hooksPath) {
  const path = (file) => join(root, file);
  const has = (file) => existsSync(path(file));
  const read = (file) => lf(readFileSync(path(file), 'utf8'));
  const write = (file, text) => { mkdirSync(dirname(path(file)), { recursive: true }); writeFileSync(path(file), text); };
  const git = gitIn(root);
  const index = readIndex(root);
  const before = [...index.keys()];
  const result = { moved: [], parked: [], kept: [], notes: [], links: [], problems: [] };

  // Read everything that belongs to the project before anything is written.
  const instructions = INSTRUCTIONS.filter((file) => index.has(file));
  const rules = mergeInstructions(instructions.map((file) => filesOf(file)[0]).filter(Boolean).map(({ from }) => read(from)));
  takeSkills();
  const replaced = before.filter((file) => INSTRUCTIONS.includes(file) || SETTINGS.includes(file) || OWNED.some((folder) => under(file, folder)));
  for (const file of replaced) if (!INSTRUCTIONS.includes(file) && !SKILLS.some((folder) => under(file, folder))) park(file, filesOf(file));
  replaced.forEach(remove);

  for (const file of CORE) cpSync(at(file), path(file), { recursive: true });
  cpSync(at(`${TEMPLATES}/local`), path('.ai/local'), { recursive: true });
  cpSync(at(`${TEMPLATES}/state`), path('.ai/state'), { recursive: true });
  write('.ai/project.yaml', fillTemplate('project.yaml', chosen));
  write('.ai/state/STATE.md', STATE);
  if (rules) {
    write('.ai/local/instructions.md', `## Project rules\n\n<!-- Taken over from ${instructions.join(' and ')}. Shorten them, see .ai/core/workflow/adopt.md -->\n\n${rules}\n`);
    result.moved.push(`${instructions.join(', ')} -> .ai/local/instructions.md`);
    const imports = [...rules.matchAll(/^@\S+$/gm)].map(([line]) => line);
    if (imports.length) result.notes.push(`the rules import ${imports.join(', ')}. Only some tools follow that: write "Read <file>" instead`);
  }
  const builds = chosen.actions === 'build';
  for (const name of WORKFLOWS) {
    if (builds && TEST_WORKFLOWS.includes(name) && !has(`.github/workflows/${name}`)) continue;
    const file = `.github/workflows/${name}`;
    if (has(file)) result.kept.push(`${file} belongs to the project. Compare it with the one of the boilerplate and join them by hand`);
    else if (exists(file)) { mkdirSync(dirname(path(file)), { recursive: true }); cpSync(at(file), path(file)); }
  }
  const own = before.filter((file) => /^\.github\/workflows\/[^/]+\.ya?ml$/.test(file) && !WORKFLOWS.includes(basename(file)));
  if (own.length) result.notes.push(`other workflows stay: ${own.join(', ')}. ${builds ? 'From now on GitHub only builds the app (github_actions in .ai/project.yaml): remove the ones that test' : 'Turn off what ci.yml and e2e.yml now do, above all E2E on each push'}`);
  // In .gitignore the last match wins. So the new lines go first, and the project's own exceptions stay valid.
  addLines('.gitignore', readText('.gitignore').split('\n'), { first: true });
  addLines('.gitattributes', ['.ai/core/githooks/* text eol=lf']);
  addLines('.env.example', exists('.env.example') ? readText('.env.example').split('\n') : []);

  // Without --force, sync refuses to replace a file that was overlooked above.
  const ai = (command) => capture(process.execPath, [path(CLI), command], { cwd: root });
  const synced = ai('sync');
  if (!synced.ok) throw new UserError(synced.err);
  result.problems = ai('check').err.split('\n').filter((line) => line.startsWith('error: ')).map((line) => line.slice(7));
  const ignored = git('ls-files', '-o', '-i', '--exclude-standard', '--', '.ai', ...INSTRUCTIONS, ...SETTINGS, ...OWNED, '.github/workflows', '.env.example').out.split('\n').filter((file) => file && basename(file) !== '.DS_Store');
  if (ignored.length) result.problems.push(`.gitignore hides files that must be committed: ${shorten(ignored)}. Remove the line that does it`);
  findLinks(before.filter((file) => !has(file)));
  addNotes();
  return result;

  /** The tracked place that a path stands for, or null if it leads out of the project or to nothing. */
  function realPlace(place) {
    let real = place;
    for (let steps = 0; steps < 20; steps++) {
      const parts = real.split('/');
      const link = parts.map((_, i) => parts.slice(0, i + 1).join('/')).find((part) => index.get(part) === FILE_LINK);
      if (!link) return index.has(real) || before.some((file) => under(file, real)) ? real : null;
      // Git knows the goal of a link also where the system cannot create links.
      const goal = git('cat-file', 'blob', `:${link}`).out;
      if (/^([/\\]|[a-z]:)/i.test(goal)) return null;
      real = posix.join(posix.dirname(link), goal, real.slice(link.length)).replace(/\/$/, '');
      if (real === '.' || under(real, '..')) return null;
    }
    return null;
  }

  /** The files at a place as { from, as }, with links inside the project followed. */
  function filesOf(place, as = '', open = []) {
    const real = realPlace(place);
    if (!real || open.includes(real)) {
      result.notes.push(`${place} is a link to something that git does not have in this project. Its content was not taken over`);
      return [];
    }
    if (index.get(real) === SUBMODULE) { result.notes.push(`${place} is a git submodule. Its content was not taken over`); return []; }
    if (index.has(real)) return [{ from: real, as }];
    return children(real).flatMap((name) => filesOf(`${real}/${name}`, as ? `${as}/${name}` : name, [...open, real]));
  }
  function children(folder) { return [...new Set(before.filter((file) => file.startsWith(`${folder}/`)).map((file) => file.slice(folder.length + 1).split('/')[0]))]; }

  function copy(files, to) {
    for (const { from, as } of files) {
      const goal = as ? `${to}/${as}` : to;
      write(goal, readFileSync(path(from)));
      if (index.get(from) === '100755') chmodSync(path(goal), 0o755);
    }
  }
  function park(place, files) {
    if (!files.length) return;
    copy(files, `${ADOPTED}/${place}`);
    result.parked.push(...files.map(({ as }) => (as ? `${place}/${as}` : place)));
  }

  function takeSkills() {
    const taken = new Map();
    for (const folder of SKILLS) {
      if (!index.has(folder) && !children(folder).length) continue;
      const base = realPlace(folder);
      if (!base) { result.notes.push(`${folder} is a link to something that git does not have in this project. It was removed, its skills were not taken over`); continue; }
      const elsewhere = !SKILLS.includes(base);
      if (elsewhere) result.notes.push(`${folder} was a link to ${base}. The skills were copied from there. ${base} stays, but no tool reads it any more: delete it when nothing else needs it`);
      for (const name of children(base)) {
        const place = `${folder}/${name}`;
        const files = filesOf(`${base}/${name}`);
        if (!files.some(({ as }) => as === 'SKILL.md')) { if (base === folder) park(place, files); continue; }
        const content = files.map(({ from, as }) => `${as}\0${readFileSync(path(from), 'base64')}`).sort().join('\n');
        // Two names that differ only in case are the same folder on macOS and Windows.
        const key = name.toLowerCase();
        if (!taken.has(key)) {
          taken.set(key, content);
          copy(files, `.ai/local/skills/${name}`);
          result.moved.push(`${place} -> .ai/local/skills/${name}`);
          if (exists(`.ai/core/skills/${name}/SKILL.md`)) result.notes.push(`the skill ${name} exists in the boilerplate too. The one of the project wins: rename it if you want both`);
        } else if (taken.get(key) !== content) park(place, files);
      }
    }
  }

  function remove(file) {
    rmSync(path(file), { force: true });
    for (let folder = dirname(file); folder !== '.'; folder = dirname(folder)) try { rmdirSync(path(folder)); } catch { break; }
  }

  function addLines(file, lines, { first = false } = {}) {
    const old = has(file) ? readFileSync(path(file), 'utf8') : '';
    const known = new Set(old.split(/\r?\n/).map((line) => line.trim()));
    const missing = lines.filter((line) => line.trim() && !line.startsWith('#') && !known.has(line.trim()));
    if (!missing.length) return;
    const end = old.includes('\r\n') ? '\r\n' : '\n';
    const added = missing.map((line) => line + end).join('');
    write(file, first ? added + old : `${old}${old && !old.endsWith('\n') ? end : ''}${added}`);
  }

  /** Links to files that are gone. Files that sync wrote again at the same place still work. */
  function findLinks(gone) {
    for (const file of git('ls-files', '-co', '--exclude-standard').out.split('\n')) {
      if (!file.endsWith('.md') || !has(file) || !statSync(path(file)).isFile() || index.get(file) === FILE_LINK || file.startsWith('.ai/')) continue;
      const text = read(file);
      for (const old of gone) {
        const linked = [...text.matchAll(/\]\(<?([^)\s>#]+)/g)].some(([, link]) => !/^[a-z]+:/i.test(link) && posix.normalize(posix.join(posix.dirname(file), decode(link))) === old);
        if (linked || text.includes(`\`${old}\``)) result.links.push(`${file} -> ${old}`);
      }
    }
  }

  function addNotes() {
    const hosts = before.filter((file) => /(^|\/)(vercel\.json|netlify\.toml|render\.yaml|fly\.toml|wrangler\.(toml|jsonc?))$/.test(file));
    if (hosts.length) result.notes.push(`${hosts.join(', ')}: this host may deploy each push to main before any test has finished. See "Production" in .ai/core/stacks/web.md`);
    const hooks = [...['.husky', 'lefthook.yml', '.pre-commit-config.yaml'].filter(has), hooksPath].filter(Boolean);
    if (hooks.length) result.notes.push(`the project has git hooks of its own (${hooks.join(', ')}). Only one set can be active: move its checks into commands in .ai/project.yaml`);
    const other = ['GEMINI.md', '.cursor', '.cursorrules', '.github/copilot-instructions.md', '.claude/commands', '.agent'].filter(has);
    if (other.length) result.notes.push(`these stay and may contradict the new rules: ${other.join(', ')}`);
    result.notes.push('commit messages must follow Conventional Commits from now on, for example "fix: keep the last set"');
    result.notes.push('cleanup-agent-branches.yml deletes claude/* and codex/* branches on GitHub once all their changes are on main');
  }
}

/** Joins instruction files. The first stays as it is. Of the others, a section is left out only if an earlier file has the same one under the same headings. */
function mergeInstructions(texts) {
  const seen = new Set();
  return texts.map((text, number) => {
    const path = [];
    const fresh = [];
    const found = [];
    for (const { level, heading, body } of sections(text.replace(/^@(\.\/)?(AGENTS|CLAUDE)\.md[ \t]*\n?/gm, ''))) {
      while (path.length && path.at(-1).level >= level) path.pop();
      const parents = [...path];
      const own = { level, heading, written: false };
      if (level) path.push(own);
      const key = JSON.stringify([...parents.map((parent) => parent.heading), heading, body.trim()]);
      found.push(key);
      if (seen.has(key)) continue;
      // A rule without the headings above it can mean the opposite.
      for (const parent of parents) if (!parent.written) { fresh.push(parent.heading); parent.written = true; }
      own.written = true;
      fresh.push([heading, body.replace(/^\n+|\s+$/g, '')].filter(Boolean).join('\n\n'));
    }
    found.forEach((key) => seen.add(key));
    return number === 0 ? text.replace(/^@(\.\/)?(AGENTS|CLAUDE)\.md[ \t]*\n?/gm, '').trim() : fresh.filter(Boolean).join('\n\n');
  }).filter(Boolean).join('\n\n');
}

/** Splits Markdown at its headings. A # inside a code block is a comment. */
function sections(text) {
  const result = [{ level: 0, heading: '', body: '' }];
  let fence = '';
  for (const line of text.split('\n')) {
    const mark = /^ {0,3}(```+|~~~+)/.exec(line)?.[1];
    if (mark && !fence) fence = mark;
    else if (mark && mark[0] === fence[0] && mark.length >= fence.length && line.trim() === mark) fence = '';
    const level = fence ? 0 : /^(#{1,6}) /.exec(line)?.[1].length ?? 0;
    if (level) result.push({ level, heading: line.trim(), body: '' });
    else result.at(-1).body += `${line}\n`;
  }
  return result.filter(({ heading, body }) => heading || body.trim());
}
const decode = (link) => { try { return decodeURIComponent(link); } catch { return link; } };

function report({ moved, parked, kept, notes, links, problems }) {
  const part = (title, lines) => { if (lines.length) console.log(`${title}\n${[...new Set(lines)].map((line) => `  ${line}`).join('\n')}\n`); };
  console.log('Unchanged: code, documents, README.md and the git history.\n');
  part('Moved:', moved);
  part(`Set aside in ${ADOPTED}/, because a person or an agent must decide:`, parked.map((file) => `${ADOPTED}/${file}`));
  part('Not replaced:', kept);
  part('Links to files that are no longer there:', links);
  part('Look at:', notes);
  part('Open points of "ai check":', problems);
}

const STATE = `# STATE

Overwrite this file, do not append. At most 60 lines.

- **Phase:** 0 (the boilerplate is being brought into an existing project)
- **Milestone:** none
- **Active task:** finish \`.ai/core/workflow/adopt.md\`
- **Blockers:** none
- **Last CI status:** no run yet
- **CI fix attempts:** 0

## Next 3 actions

1. Work through \`.ai/core/workflow/adopt.md\` until \`ai check\` passes in the real phase.
2. Show the owner the result and commit it as one commit.
3. Follow CI until it is green.
`;
