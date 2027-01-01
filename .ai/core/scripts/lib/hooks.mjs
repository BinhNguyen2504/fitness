import { capture, exists, git, readText, shell, UserError } from './util.mjs';
import { commandsOf, loadProject } from './project.mjs';
import { check } from './check.mjs';
import { previousFiles } from './sync.mjs';
import { installHooks } from './setup.mjs';
import { otherClaims } from './claim.mjs';

const TYPES = 'feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert';
const NOT_CODE = /^(\.ai|\.claude|\.agents|\.codex|docs)\/.*(?<!\.mjs)$|\.(md|txt)$|^\.(gitignore|gitattributes|mcp\.json)$/;
const TARGET_SECONDS = 60;

export async function hook([name, ...rest], args) {
  if (name === 'commit-msg') return commitMessage(rest[0]);
  if (name === 'pre-commit') return preCommit();
  if (name === 'pre-push') return prePush();
  if (name === 'session-start') return sessionStart(args.format);
  throw new UserError(`unknown hook: ${name}`);
}

function commitMessage(file) {
  const subject = readText(file).split('\n').find((line) => !line.startsWith('#'))?.trim() ?? '';
  if (/^(Merge |Revert "|fixup! |squash! )/.test(subject)) return 0;
  const problems = [];
  if (!new RegExp(`^(${TYPES})(\\([\\w./-]+\\))?!?: \\S`).test(subject)) problems.push(`write "<type>(<scope>): <what changed>", with type ${TYPES.replaceAll('|', ', ')}`);
  if (/[^\x20-\x7E]/.test(subject)) problems.push('write the subject in English');
  if (subject.length > 100) problems.push('keep the subject within 100 characters');
  if (problems.length === 0) return 0;
  console.error(`commit message rejected: "${subject}"\n- ${problems.join('\n- ')}\nExample: fix(auth): keep the session after a refresh`);
  return 1;
}

async function preCommit() {
  const started = Date.now();
  const list = (...args) => git(...args).out.split('\n').filter(Boolean);
  const staged = list('diff', '--cached', '--name-only');
  const generated = new Set([...previousFiles(), '.ai/generated.json']);
  const unstaged = [...list('diff', '--name-only'), ...list('ls-files', '-o', '--exclude-standard')].filter((file) => generated.has(file));
  if (unstaged.length) { console.error(`these generated files belong to the commit: git add ${unstaged.join(' ')}`); return 1; }
  if (!(await check({ quiet: true }))) return 1;

  if (staged.some((file) => !NOT_CODE.test(file))) {
    // The checks below read the folder, not the commit. Code that is left out here would fail only in CI.
    const left = [...new Set([...list('diff', '--name-only'), ...list('ls-files', '-o', '--exclude-standard')])].filter((file) => !NOT_CODE.test(file));
    if (left.length) {
      console.error(`this code is in the folder but not in the commit:\n  ${left.slice(0, 20).join('\n  ')}\nDoes it belong to the task? git add it. Is it generated or private? Add it to .gitignore. Is it other work? git stash push -k -u, commit, then git stash pop`);
      return 1;
    }
    const project = loadProject();
    const jobs = ['lint', 'typecheck', 'test_affected'].map(async (name) => {
      for (const command of commandsOf(project, name)) {
        const { code, out } = await shell(command, { quiet: true });
        if (code !== 0) { console.error(`${name} failed: ${command}\n${out}`); return false; }
      }
      return true;
    });
    if ((await Promise.all(jobs)).includes(false)) return 1;
  }
  const seconds = (Date.now() - started) / 1000;
  if (seconds > TARGET_SECONDS) console.warn(`warning: pre-commit took ${Math.round(seconds)} s, the target is ${TARGET_SECONDS} s. See .ai/core/workflow/test-policy.md`);
  return 0;
}

async function prePush() {
  let input = '';
  for await (const chunk of process.stdin) input += chunk;
  for (const line of input.split('\n').filter(Boolean)) {
    const [, localSha, remoteRef, remoteSha] = line.split(' ');
    const none = (sha) => /^0+$/.test(sha);
    if (remoteRef !== 'refs/heads/main') continue;
    if (none(localSha)) { console.error('main must not be deleted'); return 1; }
    if (!none(remoteSha) && !git('merge-base', '--is-ancestor', remoteSha, localSha).ok) {
      console.error('this push would rewrite main. Run: git pull --rebase origin main, then push again');
      return 1;
    }
  }
  return 0;
}

/** Prints the shared state for the agent. A problem here must never stop a session. */
function sessionStart(format) {
  const notes = [];
  installHooks((note) => notes.push(note));
  if (git('remote', 'get-url', 'origin').ok) {
    const quick = { env: { ...process.env, GIT_TERMINAL_PROMPT: '0' }, timeout: 20_000 };
    const fetched = capture('git', ['fetch', '-q', 'origin', 'main'], quick);
    if (!fetched.ok) notes.push('Could not fetch origin/main. Run git pull --rebase before working.');
    else if (git('rev-parse', 'HEAD').out !== git('rev-parse', 'origin/main').out) {
      if (git('status', '--porcelain').out) notes.push('There are uncommitted changes and main has moved. Commit, then run git pull --rebase origin main.');
      else if (!git('merge', '-q', '--ff-only', 'origin/main').ok) notes.push('This copy and origin/main have different commits. Run git pull --rebase origin main.');
    }
    const held = fetched.ok ? otherClaims() : [];
    if (held.length) notes.push(`Tasks held by other copies, do not start them: ${held.map((c) => `${c.id} (${c.by}, for ${c.since})`).join(', ')}`);
  }
  const parts = ['Project state (.ai/state). Follow the session protocol in AGENTS.md.', ...notes];
  for (const file of ['.ai/state/STATE.md', '.ai/state/handoff.md']) if (exists(file)) parts.push(`--- ${file}\n${readText(file).trim()}`);
  const text = parts.join('\n\n');
  console.log(format === 'antigravity' ? JSON.stringify({ injectSteps: [{ systemMessage: { systemMessage: text } }] }) : text);
  return 0;
}
