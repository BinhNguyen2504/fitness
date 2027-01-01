import { capture, git, UserError } from './util.mjs';
import { commandsOf, loadProject } from './project.mjs';

/** Owner and name are the last two parts of the URL: SSH host aliases and the Claude cloud proxy change the host. */
export function parseRepo(url) {
  // Without this check the names of local folders would be sent to GitHub as a repository name.
  if (!/^(https?|ssh|git):\/\/|^[\w.-]+@[\w.-]+:/.test(url)) return null;
  const match = /([\w.-]+)\/([\w.-]+?)(?:\.git)?\/?$/.exec(url.replace(/^[^/]*@[^:/]+:/, ''));
  return match ? `${match[1]}/${match[2]}` : null;
}

/** Keeps the newest run per workflow for one commit. `runs` is newest first, as gh returns it. */
export function chooseRuns(runs, sha) {
  const chosen = [];
  for (const run of runs) if (run.headSha === sha && !chosen.some((other) => other.workflowName === run.workflowName)) chosen.push(run);
  const good = ['success', 'skipped', 'neutral'];
  chosen.state = chosen.length === 0 ? 'none'
    : chosen.some((run) => run.status === 'completed' && !good.includes(run.conclusion)) ? 'red'
      : chosen.some((run) => run.status !== 'completed') ? 'pending' : 'green';
  return chosen;
}

function gh(...args) {
  const repo = parseRepo(git('remote', 'get-url', 'origin').out);
  if (!repo) throw new UserError('the git remote "origin" is not a GitHub repository, so there is no CI to follow yet');
  const result = capture('gh', [...args, '-R', repo]);
  if (!result.ok) throw new UserError(`gh failed: ${result.err || 'is the GitHub CLI installed and signed in?'}\nWithout gh, read the runs through the GitHub MCP server or the Actions page.`);
  return result.out;
}

function latest() {
  git('fetch', '-q', 'origin', 'main');
  const sha = git('rev-parse', 'origin/main').out;
  const runs = JSON.parse(gh('run', 'list', '--branch', 'main', '--limit', '30', '--json', 'databaseId,headSha,workflowName,status,conclusion,url'));
  return { sha, runs: chooseRuns(runs, sha) };
}

function print({ sha, runs }) {
  console.log(`main ${sha.slice(0, 7)}: ${runs.state === 'none' ? 'no run yet' : runs.state}`);
  for (const run of runs) console.log(`  ${run.workflowName}: ${run.conclusion || run.status}  ${run.url}`);
}

const EXIT = { green: 0, red: 1, pending: 2, none: 2 };
const wait = (seconds) => new Promise((done) => { setTimeout(done, seconds * 1000); });

export async function ci([action, ...rest], args) {
  if (action === 'plan') return plan(args);
  if (action === 'status') { const now = latest(); print(now); return EXIT[now.runs.state]; }
  if (action === 'logs') {
    const { runs } = latest();
    const ids = rest.length ? rest : runs.filter((run) => run.status === 'completed' && run.conclusion !== 'success' && run.conclusion !== 'skipped').map((run) => String(run.databaseId));
    if (ids.length === 0) { console.log('no failed run for the newest commit on main'); return 0; }
    for (const id of ids) console.log(gh('run', 'view', id, '--log-failed').split('\n').slice(-Number(args.lines ?? 200)).join('\n'));
    return 0;
  }
  if (action === 'watch') {
    const deadline = Date.now() + Number(args.timeout ?? 30) * 60_000;
    const startedAt = Date.now();
    for (;;) {
      const now = latest();
      const { state } = now.runs;
      // A run needs a moment to appear after a push. If none appears, say so instead of reporting green.
      const settled = state === 'green' || state === 'red' || (state === 'none' && Date.now() - startedAt > 120_000);
      if (settled || Date.now() > deadline) { print(now); return EXIT[state]; }
      await wait(10);
    }
  }
  throw new UserError('usage: ci <status|watch|logs> [--timeout minutes] [--lines n]');
}

/** Is HEAD older than `green`, the last commit whose run was green? Then this is an old run that was started again. */
export function isOutdated(green) {
  return Boolean(green) && git('rev-parse', green).out !== git('rev-parse', 'HEAD').out && git('merge-base', '--is-ancestor', 'HEAD', green).ok;
}

/** What happened since `before`, the last commit whose run was green? Unknown counts as changed. */
function since(before, project) {
  const old = before ? git('show', `${before}:.ai/project.yaml`) : { ok: false };
  // Every commit counts, not only the difference of the two ends: a version that was taken back may be in production.
  const range = old.ok ? git('log', '-m', '--name-only', '--format=', `${before}..HEAD`) : { ok: false };
  if (!range.ok) return { files: true, changed: true, closed: false };
  const number = (key) => Number(new RegExp(`^${key}:\\s*(\\d+)`, 'm').exec(old.out)?.[1]);
  const [phase, milestone] = [number('phase'), number('milestone')];
  const files = range.out.split('\n').some((file) => file && !/^(docs|\.ai|\.claude|\.agents|\.codex)\/|^[^/]+\.md$/.test(file));
  return {
    files,
    // In another phase other tests are due, even when no file of the product changed.
    changed: files || phase !== project.phase,
    // A milestone ended, and its run in phase 6 was not green or never happened.
    closed: (phase === 5 || (phase === 6 && files)) && (project.phase === 7 || (project.phase === 5 && milestone !== project.milestone)),
  };
}

/** Used by the workflows: prints which E2E suites this run may start and whether it may deploy. */
function plan({ event = 'push', suite = 'web', before }) {
  const project = loadProject();
  const { phase } = project;
  const has = (name) => commandsOf(project, name).length > 0;
  const byHand = event === 'workflow_dispatch';
  const wants = (name) => suite === name || suite === 'all';
  const outdated = isOutdated(before);
  const { changed, closed } = outdated ? { changed: false, closed: false } : since(before, project);
  const pushed = event === 'push' && changed;

  const web = has('e2e_web') && ((phase >= 7 && byHand && wants('web')) || (phase >= 8 && (event === 'schedule' || (pushed && project.e2e_trigger === 'push'))));
  const smoke = has('e2e_smoke') && ((event === 'push' && ((phase === 6 && changed) || closed)) || (phase >= 6 && byHand && suite === 'smoke'));
  const mobile = has('e2e_mobile') && phase >= 7 && byHand && wants('mobile') && Boolean(project.gates?.product_done);
  // Production gets only a commit that the full suite tests in this run. A product without web E2E has no suite to wait for.
  const tested = has('e2e_web') ? web && event !== 'schedule' : pushed || (byHand && wants('web'));
  const deploy = has('deploy') && phase >= 8 && Boolean(project.gates?.release) && tested && !outdated;
  console.log(`suite=${web ? 'web' : smoke ? 'smoke' : ''}\nweb=${web}\nmobile=${mobile}\ndeploy=${deploy}`);
  return 0;
}
