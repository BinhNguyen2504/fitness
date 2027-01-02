import { statSync } from 'node:fs';
import { at, CLI, exists, git, readText, sameContent, walk } from './util.mjs';
import { asList, buildsOnly, documentsOf, filesAt, isApp, progressProblems, projectProblems, TEST_WORKFLOWS } from './project.mjs';
import { agents, enabledServers, skillFolders } from './source.mjs';
import { ADOPTED, build, strayFiles } from './sync.mjs';
import { parseFrontmatter } from './yaml.mjs';

const ROOT_LINES = 150;
const ROOT_BYTES = 16 * 1024;
const STATE_LINES = 60;
const SKILL_KB = 100;
const SKILL_FIELDS = ['name', 'description', 'license', 'compatibility', 'metadata', 'allowed-tools'];

// The left boundary matters: without it "Task-based-..." looks like an API key.
const SECRETS = [
  /(?<![A-Za-z0-9])sk-[A-Za-z0-9_-]{20,}/, /\bgh[pousr]_[A-Za-z0-9]{30,}/, /\bgithub_pat_[A-Za-z0-9_]{30,}/, /\bsbp_[a-f0-9]{30,}/,
  /\bAKIA[0-9A-Z]{16}\b/, /\bAIza[0-9A-Za-z_-]{35}/, /\bxox[abprs]-[A-Za-z0-9-]{20,}/, /\bctx7sk-[A-Za-z0-9-]{20,}/, /\b\d{8,10}:AA[A-Za-z0-9_-]{30,}/,
  /\beyJ[A-Za-z0-9_-]{15,}\.eyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{10,}/, /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  /\b[rs]k_(live|test)_[A-Za-z0-9]{16,}/, /\bwhsec_[A-Za-z0-9+/]{24,}/, /\bsb_secret_[A-Za-z0-9_-]{20,}/, /\bGOCSPX-[A-Za-z0-9_-]{20,}/, /\bfigd_[A-Za-z0-9_-]{30,}/,
  /\bglpat-[A-Za-z0-9_-]{20,}/, /\bnpm_[A-Za-z0-9]{36}\b/, /\bSG\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{30,}/,
  /aws_?secret_?(access_?)?key['"]?\s*[:=]\s*['"]?[A-Za-z0-9/+]{40}(?![A-Za-z0-9/+])/i,
];
// An address with a password, unless the password is a placeholder or the host is on this machine.
const ADDRESS = /\b[a-z][a-z0-9+]*:\/\/[^\s:@/'"`]+:([^\s@/'"`]{8,})@([\w-]+(?:\.[\w-]+)+)/gi;
const PLACEHOLDER = /[<>[\]{}$*]|\.\.\.|pass|your|change|secret|example|xxx/i;
const LOCAL_HOST = /^(127\.|0\.0\.0\.0|10\.|192\.168\.)|(^|\.)example(\.\w+)?$|\.(local|test|invalid|internal)$/i;
const isSecret = (line) => SECRETS.some((pattern) => pattern.test(line)) || [...line.matchAll(ADDRESS)].some(([, password, host]) => !PLACEHOLDER.test(password) && !LOCAL_HOST.test(host));
const SLEEPS = /waitForTimeout\s*\(|Thread\.sleep\s*\(|\bsleep\s*\(\s*\d|Task\.sleep|Future(<\w*>)?\.delayed\s*\(|cy\.wait\s*\(\s*\d|setTimeout\s*\(/;
const TEST_IDS = [/getByTestId\(\s*(['"`])(.+?)\1/g, /data-testid=\\?(["'])(.+?)\\?\1/g, /(?:Value)?Key\(\s*(['"])(.+?)\1/g, /matching\(identifier:\s*(")(.+?)\1/g, /^\s*(?:- )?id:\s*(["'])(.+?)\1/gm];
const TEXT = /\.(md|mdx|json|jsonc|ya?ml|toml|rules|mjs|cjs|js|jsx|ts|tsx|dart|swift|kt|java|py|rb|go|rs|sh|sql|html|css|env|example|txt|plist|xcconfig|gradle|properties|csv)$|(^|\/)[^.]+$|(^|\/)\.[^/.]+$/i;

export async function check({ quiet = false } = {}) {
  const problems = [];
  const say = (message) => problems.push(message);
  const { files, warnings, project } = await build();

  problems.push(...projectProblems(project), ...progressProblems(project));
  for (const [file, text] of files)
    if (!exists(file) || !sameContent(file, text)) say(`${file} is not up to date: run node ${CLI} sync`);
  for (const file of strayFiles(files)) say(`${file} is not generated: move it to .ai/local/ and run node ${CLI} sync`);

  for (const file of walk(ADOPTED)) say(`${file} is left from the set-up before the boilerplate: take over what the project needs, then delete it. See .ai/core/workflow/adopt.md`);

  const report = checkRootSize(files, say);
  checkSkills(say, warnings);
  checkAgents(say);
  checkEnv(project, say);
  checkState(project, say);
  checkWorkflows(project, say);
  checkReferences(project, say);
  checkE2e(project, say);
  checkSecrets(say);

  warnings.forEach((warning) => console.warn(`warning: ${warning}`));
  problems.forEach((problem) => console.error(`error: ${problem}`));
  if (!quiet || problems.length) console.log([...report, problems.length ? `check: ${problems.length} problem(s)` : 'check: ok'].join('\n'));
  return problems.length === 0;
}

function checkRootSize(files, say) {
  return ['AGENTS.md', 'CLAUDE.md'].filter((file) => files.has(file)).map((file) => {
    const text = files.get(file);
    const lines = text.trimEnd().split('\n').length;
    const bytes = Buffer.byteLength(text);
    if (lines > ROOT_LINES || bytes > ROOT_BYTES) say(`${file} has ${lines} lines and ${bytes} bytes: the limit is ${ROOT_LINES} lines and ${ROOT_BYTES} bytes. Move details into a skill or workflow file`);
    return `${file}: ${lines} lines, ${(bytes / 1024).toFixed(1)} KiB`;
  });
}

function checkSkills(say, warnings) {
  // A project may bring skills along that it must not or does not want to rewrite, for example copies from elsewhere.
  const local = { silent: [], long: [] };
  for (const { name, folder, files } of skillFolders()) {
    const main = `${folder}/SKILL.md`;
    if (!files.includes(main)) { say(`${folder} has no SKILL.md`); continue; }
    let skill;
    try { skill = parseFrontmatter(readText(main), main); } catch (error) { say(error.message); continue; }
    const { data, body } = skill;
    if (data.name !== name) say(`${main}: name must equal the folder name`);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name) || name.length > 64) say(`${main}: name must be at most 64 lowercase letters, digits and single hyphens`);
    const description = String(data.description ?? '');
    const own = folder.startsWith('.ai/local/');
    const silent = !/\bUse (this |only )?when\b/i.test(description);
    if (silent && own && description) local.silent.push(name);
    else if (silent) say(`${main}: description must say what the skill does and "Use when ..."`);
    if (description.length > 1024) say(`${main}: description is longer than 1024 characters`);
    for (const key of Object.keys(data)) if (!SKILL_FIELDS.includes(key)) say(`${main}: field "${key}" is not in the Agent Skills standard. Put provider-only fields into .ai/adapters/`);
    const long = body.split('\n').length > 200;
    if (long && own) local.long.push(name);
    else if (long) say(`${main}: over 200 lines. Move details to references/`);
    const kb = files.reduce((sum, file) => sum + statSync(at(file)).size, 0) / 1024;
    if (kb > SKILL_KB) say(`${folder} is ${Math.round(kb)} KB: the limit is ${SKILL_KB} KB`);
    for (const [, target] of body.matchAll(/\]\(((?:references|scripts|assets)\/[^)#]+)/g)) if (!files.includes(`${folder}/${target}`)) say(`${main} links to a missing file: ${target}`);
  }
  if (local.silent.length) warnings.push(`these skills do not say "Use when ...", so a tool may not choose them by itself: ${local.silent.join(', ')}`);
  if (local.long.length) warnings.push(`these skills fill the context, they have over 200 lines: ${local.long.join(', ')}`);
}

function checkAgents(say) {
  for (const { name, file, data } of agents()) {
    if (data.name !== name) say(`${file}: name must equal the file name`);
    if (!/\bUse when\b/i.test(data.description ?? '')) say(`${file}: description must contain "Use when ..."`);
    if (!['read', 'write'].includes(data.access)) say(`${file}: access must be read or write`);
    if (!['inherit', 'fast', 'strong'].includes(data.model)) say(`${file}: model must be inherit, fast or strong`);
  }
}

function checkEnv(project, say) {
  const example = exists('.env.example') ? readText('.env.example') : '';
  for (const server of enabledServers(project).servers)
    if (server.env && !new RegExp(`^#?\\s*${server.env}=`, 'm').test(example)) say(`.env.example does not list ${server.env}, which the MCP server ${server.name} needs`);
}

function checkState(project, say) {
  for (const file of ['.ai/state/STATE.md', '.ai/state/handoff.md']) {
    if (!exists(file)) { if (file.endsWith('STATE.md')) say(`${file} is missing`); continue; }
    const lines = readText(file).trimEnd().split('\n').length;
    if (lines > STATE_LINES) say(`${file} has ${lines} lines: the limit is ${STATE_LINES}. Overwrite it and move history to .ai/state/log/`);
  }
  const phase = exists('.ai/state/STATE.md') && /\*\*Phase:\*\*\s*(\d)/.exec(readText('.ai/state/STATE.md'))?.[1];
  if (phase !== false && Number(phase) !== project.phase) say(`.ai/state/STATE.md must contain "**Phase:** ${project.phase}", the phase in .ai/project.yaml`);
}

/** A forgotten test workflow would use up the minutes that are meant for builds. */
function checkWorkflows(project, say) {
  if (!buildsOnly(project)) return;
  for (const file of walk('.github/workflows')) if (/ai\.mjs (test|run coverage)\b/.test(readText(file))) say(`${file} runs tests, but .ai/project.yaml says github_actions: build. Delete the workflow: the tests run on a developer machine`);
}

/** Documents name files as inline code. A path that is not a pattern must exist. */
function checkReferences(project, say) {
  const lessons = ['.ai/core/knowledge/lessons-learned.md', '.ai/local/knowledge/lessons-learned.md'];
  // Workflows belong to the project: an upgrade does not add them, and not every product needs each of them.
  const notHere = [...(buildsOnly(project) ? TEST_WORKFLOWS : []), ...(isApp(project) ? [] : ['app-build.yml'])].map((name) => `.github/workflows/${name}`);
  const isPattern = (path) => /[<>*{}\s]|YYYY/.test(path) || notHere.includes(path);
  for (const file of lessons.filter(exists)) {
    const rules = readText(file).split('\n').filter((line) => line.startsWith('- **Enforced by:**') || /^\| L\d+ /.test(line));
    for (const [, path] of rules.join('\n').matchAll(/`((?:core|local|state|\.ai|\.github)\/[^`]+)`/g)) {
      const real = /^(core|local|state)\//.test(path) ? `.ai/${path}` : path;
      if (!isPattern(path) && !exists(real)) say(`${file} points to a missing file: ${path}`);
    }
  }
  const documents = [...walk('.ai/core'), ...walk('.ai/local'), ...walk('.ai/adapters'), '.ai/README.md']
    .filter((file) => file.endsWith('.md') && !file.includes('/templates/') && !lessons.includes(file) && exists(file));
  const optionalFiles = /^\.ai\/(local|state)\//;
  for (const file of documents)
    for (const [, path] of readText(file).matchAll(/`(\.ai\/[^`\s]+)`/g))
      if (!isPattern(path) && !optionalFiles.test(path) && !exists(path)) say(`${file} points to a missing file: ${path}`);
}

function checkE2e(project, say) {
  const specs = documentsOf(project, 'docs/03-specs/screens/').flatMap(filesAt).map(readText).join('\n');
  const known = [...specs.matchAll(/`([^`\n]+)`/g)].map(([, id]) => id);
  const patterns = known.filter((id) => /\{\w+\}/.test(id)).map((id) => new RegExp(`^${id.split(/\{\w+\}/).map(escape).join('.+')}$`));
  for (const file of asList(project.e2e_paths).flatMap(walk)) {
    const text = readText(file);
    text.split('\n').forEach((line, index) => { if (SLEEPS.test(line)) say(`${file}:${index + 1} uses a fixed sleep: wait for a visible state instead`); });
    for (const pattern of TEST_IDS)
      for (const [, , raw] of text.matchAll(pattern)) {
        const id = raw.replace(/\$\{[^}]*\}|\$\w+|\\\([^)]*\)/g, 'x');
        if (!known.includes(id) && !patterns.some((p) => p.test(id))) say(`${file} uses the test ID "${raw}", which no file in docs/03-specs/screens defines`);
      }
  }
}
const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function checkSecrets(say) {
  const listed = git('ls-files', '-co', '--exclude-standard').out.split('\n').filter(Boolean);
  const tracked = git('ls-files').out.split('\n');
  for (const file of tracked) if (/(^|\/)\.env($|\.)/.test(file) && !/\.(example|sample|template)$/.test(file)) say(`${file} is committed: remove it with git rm --cached and rotate its values`);
  for (const file of listed) {
    if (!TEXT.test(file) || !exists(file) || !statSync(at(file)).isFile() || statSync(at(file)).size > 1024 * 1024) continue;
    readText(file).split('\n').forEach((line, index) => { if (isSecret(line)) say(`${file}:${index + 1} looks like a secret: use an environment variable`); });
  }
}
