import { statSync } from 'node:fs';
import { at, exists, readText, UserError, walk } from './util.mjs';
import { parseYaml } from './yaml.mjs';

export const BOILERPLATE_NAME = 'ai-product-boilerplate';
export const PRODUCT_TYPES = ['web', 'mobile', 'ios'];
export const COMMANDS = ['lint', 'typecheck', 'test_affected', 'test_full', 'coverage', 'e2e_web', 'e2e_mobile'];
// They build the file that the owner installs on a phone.
export const APP_COMMANDS = ['build_android', 'build_ios'];
// Commands that came later. A project from an older version may not have them yet.
const LATER_COMMANDS = ['e2e_smoke', 'backup', 'migrate', 'deploy', ...APP_COMMANDS];
export const APP_FILES = { android: '.apk', ios: '.ipa' };
// Everything that can be in the app. A change of documents, state or agent files does not make a build old.
export const PRODUCT = ['.', ...['docs', '.ai', '.github', '.claude', '.agents', '.codex', '.mcp.json', '.env.example', '.gitignore', '.gitattributes'].map((path) => `:(exclude)${path}`), ':(exclude,glob)*.md'];
const GATES = ['requirements', 'design', 'specification', 'milestones', 'product_done', 'release'];

export function loadProject() {
  if (!exists('.ai/project.yaml')) throw new UserError('.ai/project.yaml is missing');
  return parseYaml(readText('.ai/project.yaml'), '.ai/project.yaml');
}

export const isApp = (project) => asList(project.product_types).some((type) => type !== 'web');
/** GitHub only builds the app, and all tests run on a developer machine. A project that says nothing is tested on GitHub. */
/** From the first code until the owner says that the product is done: screens and flows still change, so only the unit tests of a feature run. */
export const building = ({ phase, gates }) => phase >= 5 && phase <= 7 && !gates?.product_done;
export const buildsOnly = (project) => project.github_actions === 'build';
/** The workflows that test. A project whose GitHub only builds does not have them. */
export const TEST_WORKFLOWS = ['ci.yml', 'e2e.yml'];
export const asList = (value) => (Array.isArray(value) ? value : value ? [value] : []);
export const commandsOf = (project, name) => asList(project.commands?.[name]);
export const lookup = (project, path) => path.split('.').reduce((node, key) => node?.[key], project);

/** Returns every problem in project.yaml, including phases that were entered without an approval. */
export function projectProblems(project) {
  const problems = [];
  const say = (message) => problems.push(`.ai/project.yaml: ${message}`);
  if (!/^[a-z0-9][a-z0-9-]*$/.test(project.name ?? '')) say('name must use lowercase letters, digits and hyphens');
  const types = asList(project.product_types);
  if (types.length === 0) say('product_types is empty');
  for (const type of types) if (!PRODUCT_TYPES.includes(type)) say(`unknown product type "${type}" (use ${PRODUCT_TYPES.join(', ')})`);
  for (const key of ['chat', 'docs', 'code']) if (!project.languages?.[key]) say(`languages.${key} is empty`);
  for (const key of COMMANDS) if (!(key in (project.commands ?? {}))) say(`commands.${key} is missing (use "" when it does not apply)`);
  for (const key of GATES) if (!(key in (project.gates ?? {}))) say(`gates.${key} is missing`);
  if (!['push', 'manual'].includes(project.e2e_trigger)) say('e2e_trigger must be push or manual');

  if (!['full', 'build'].includes(project.github_actions ?? 'full')) say('github_actions must be full or build');
  // Production gets only what was tested in the same run, and no developer machine can prove that.
  if (buildsOnly(project) && types.includes('web')) say('a web product needs github_actions: full, with ci.yml and e2e.yml from the boilerplate');
  else if (buildsOnly(project) && commandsOf(project, 'deploy').length > 0) say('commands.deploy needs github_actions: full, because only a commit that was tested in the same run may be deployed');

  const { phase, milestone, gates = {} } = project;
  if (!Number.isInteger(phase) || phase < 0 || phase > 8) say('phase must be a number from 0 to 8');
  const date = (gate) => /^\d{4}-\d{2}-\d{2}$/.test(gates[gate] ?? '');
  const need = (from, gate) => { if (phase >= from && !date(gate)) say(`phase ${phase} needs the owner's approval first: gates.${gate} has no date`); };
  need(2, 'requirements');
  need(3, 'design');
  need(4, 'specification');
  need(8, 'product_done');
  need(8, 'release');
  if (phase >= 5 && phase <= 7) {
    if (!Number.isInteger(milestone) || milestone < 1) say(`phase ${phase} needs a milestone number`);
    else if (!asList(gates.milestones).includes(milestone)) say(`milestone ${milestone} is not approved: add it to gates.milestones after the owner says yes`);
  }
  if (phase >= 5) for (const key of ['lint', 'test_affected', 'test_full']) if (commandsOf(project, key).length === 0) say(`phase ${phase} needs commands.${key}`);
  const [affected, full] = ['test_affected', 'test_full'].map((key) => commandsOf(project, key).join('\n'));
  if (phase >= 5 && affected && affected === full) say('commands.test_affected must select tests by change, but it is the same as commands.test_full');
  for (const key of Object.keys(project.commands ?? {})) if (![...COMMANDS, ...LATER_COMMANDS].includes(key)) say(`unknown command: commands.${key}`);
  const [smoke, web] = ['e2e_smoke', 'e2e_web'].map((key) => commandsOf(project, key).join('\n'));
  if (phase >= 5 && types.includes('web') && !web) say('commands.e2e_web is empty, so a web product would be released without E2E');
  if (web && smoke === web) say('commands.e2e_smoke must select a few specs, but it is the same as commands.e2e_web');
  if (commandsOf(project, 'migrate').length > 0 && commandsOf(project, 'backup').length === 0) say('commands.migrate changes the production database, so commands.backup must not be empty');
  for (const [platform, ending] of Object.entries(APP_FILES)) {
    const builds = commandsOf(project, `build_${platform}`).length > 0;
    const file = project.app_files?.[platform];
    if (file && !file.endsWith(ending)) say(`app_files.${platform} must be an ${ending} file, which the owner can install`);
    if (builds && !file) say(`commands.build_${platform} needs app_files.${platform}, the file that it writes`);
    if (phase >= 5 && isApp(project) && asList(project.platforms).includes(platform) && !builds) say(`commands.build_${platform} is empty, so the owner could not get a build to try`);
  }
  const targets = Object.keys(project.coverage_targets ?? {});
  if (phase >= 5 && targets.length > 0) {
    if (commandsOf(project, 'coverage').length === 0) say('coverage_targets needs commands.coverage');
    if (asList(project.coverage_report).length === 0) say('coverage_targets needs coverage_report, the file that commands.coverage writes');
    for (const name of targets) if (asList(project.coverage_paths?.[name]).length === 0) say(`coverage_targets.${name} needs coverage_paths.${name}, the folders it applies to`);
  }
  return problems;
}

/** Documents that a phase needs from the phases before it. A path ending in "/" needs at least one file. */
const NEEDED = {
  1: ['docs/00-idea.md'],
  2: ['prd', 'user-stories', 'nfr', 'glossary'].map((name) => `docs/01-requirements/${name}.md`),
  3: ['flows.md', 'design-system.md', 'tokens.json', 'prototype/index.html'].map((name) => `docs/02-design/${name}`),
  4: ['screens/', 'messages.md', 'data-model.md', 'architecture.md', 'test-strategy.md', 'traceability.md', 'accessibility.md'].map((name) => `docs/03-specs/${name}`),
  5: ['docs/04-plan/roadmap.md', 'docs/adr/'],
  7: ['docs/05-release/review-criteria.md'],
  8: ['docs/05-release/v1.md', 'docs/05-release/final-review.md', 'CHANGELOG.md'],
};
const REVIEW = 'docs/05-release/final-review.md';
/** Where a project keeps a document. Only a project that is older than the boilerplate names other places. */
export const documentsOf = (project, file) => { const own = asList(project.documents?.[file]); return own.length ? own : [file]; };
/** The files that a path stands for: itself, or all files of a folder. */
export const filesAt = (path) => { const file = path.replace(/\/$/, ''); return !exists(file) ? [] : statSync(at(file)).isDirectory() ? walk(file) : [file]; };
const filled = (file) => filesAt(file).some((found) => readText(found).trim() !== '');

/** Rows of the backlog as { id, milestone, status }. Columns are found by their titles. */
export function backlogTasks(text) {
  const rows = text.split('\n').filter((line) => line.trim().startsWith('|')).map((line) => line.trim().replace(/^\||\|$/g, '').split('|').map((cell) => cell.trim()));
  const head = rows.find((cells) => cells.includes('ID') && cells.includes('Status'));
  if (!head) return [];
  const [id, milestone, status] = ['ID', 'Milestone', 'Status'].map((title) => head.indexOf(title));
  return rows.filter((cells) => cells !== head && !/^[-: ]*$/.test(cells[id] ?? '')).map((cells) => ({ id: cells[id], milestone: cells[milestone] ?? '', status: cells[status] ?? '' }));
}

/** An approval date proves that the owner said yes, not that the work is there. */
export function progressProblems(project) {
  const problems = [];
  const { phase, milestone, gates = {} } = project;
  for (const [from, files] of Object.entries(NEEDED))
    for (const file of files) {
      const named = asList(project.documents?.[file]);
      for (const real of named) if (!filled(real)) problems.push(`.ai/project.yaml: documents names ${real} as ${file}, but it is missing or empty`);
      if (phase >= from && !named.length && !filled(file)) problems.push(`phase ${phase} needs ${file}, which is missing or empty`);
    }
  for (const name of Object.keys(project.documents ?? {})) if (!Object.values(NEEDED).flat().includes(name)) problems.push(`.ai/project.yaml: unknown document ${name}. Known are: ${Object.values(NEEDED).flat().join(', ')}`);
  if (!(phase >= 5)) return problems;

  // The one independent review comes last. The newest round is at the end of the file, so its result counts.
  if (phase >= 8) for (const file of documentsOf(project, REVIEW).filter(filled)) {
    const result = [...filesAt(file).map(readText).join('\n').matchAll(/<!-- result: (.*?) -->/g)].at(-1)?.[1].trim();
    if (!/^(approved|accepted by the owner: \S.*)$/.test(result ?? '')) problems.push(`${file} does not approve the product: its last line "<!-- result: ... -->" must be "approved", or "accepted by the owner: reason"`);
  }

  const approved = asList(gates.milestones);
  const closed = approved.filter((number) => phase >= 7 || number < milestone);
  for (const number of closed) {
    const file = `docs/05-release/milestone-${number}.md`;
    if (!filled(file)) { problems.push(`milestone ${number} is not closed: ${file} is missing or empty`); continue; }
    const text = readText(file);
    const images = [...text.matchAll(/!\[[^\]]*\]\(([^)\s]+)[^)]*\)/g)].map(([, path]) => path).filter((path) => !/^https?:/.test(path));
    if (images.length === 0 && !/<!-- no screens: \S.* -->/.test(text)) problems.push(`${file} shows no screen: add screenshots, or the line "<!-- no screens: reason -->"`);
    for (const path of images) if (!exists(`docs/05-release/${path}`)) problems.push(`${file} shows a missing image: ${path}`);
  }
  const over = [...closed.map(String), ...(phase >= 8 ? ['v1'] : [])];
  for (const { id, milestone: of, status } of exists('.ai/state/backlog.md') ? backlogTasks(readText('.ai/state/backlog.md')) : [])
    if (over.includes(of) && /^(todo|doing)/.test(status)) problems.push(`.ai/state/backlog.md: ${id} is "${status}", but phase ${phase}, milestone ${milestone} comes after ${of === 'v1' ? 'v1' : `milestone ${of}`}`);
  return problems;
}
