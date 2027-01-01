// Says on the remote which copy works on a task. A claim is a small ref, refs/claims/<task>: the remote accepts
// only one, it needs no commit on main, and it starts no CI run.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { resolve } from 'node:path';
import { capture, exists, git, readText, ROOT, UserError, writeText } from './util.mjs';
import { backlogTasks } from './project.mjs';

const BACKLOG = '.ai/state/backlog.md';
const PREFIX = 'refs/claims/';
const quick = { env: { ...process.env, GIT_TERMINAL_PROMPT: '0' }, timeout: 30_000 };
const remote = (...args) => capture('git', args, quick);

/** A random name for this copy. It stays in .git, so it says nothing about the machine or its owner. */
function copyId() {
  const file = resolve(ROOT, git('rev-parse', '--git-path', 'ai-copy').out);
  try {
    if (!existsSync(file)) writeFileSync(file, randomUUID().slice(0, 8));
    return readFileSync(file, 'utf8').trim();
  } catch { return null; } // a sandbox that protects .git
}

const provider = () => (process.env.CLAUDECODE ? 'claude' : Object.keys(process.env).some((name) => name.startsWith('CODEX_')) ? 'codex' : 'an agent');

function age(seconds) {
  const minutes = Math.max(0, Math.round((Date.now() / 1000 - seconds) / 60));
  return minutes < 90 ? `${minutes} min` : minutes < 48 * 60 ? `${Math.round(minutes / 60)} h` : `${Math.round(minutes / 1440)} days`;
}

/** Claims as this copy last saw them. */
function known() {
  const mine = copyId();
  return git('for-each-ref', '--format=%(refname)%09%(objectname)%09%(committerdate:unix)%09%(contents:subject)', PREFIX).out.split('\n').filter(Boolean).map((line) => {
    const [ref, sha, date, subject] = line.split('\t');
    const [, by, copy] = /^(.*) \[(\w+)\]$/.exec(subject) ?? [null, 'another tool', ''];
    return { id: ref.slice(PREFIX.length), ref, sha, by, since: age(Number(date)), mine: mine !== null && copy === mine };
  });
}
const refresh = () => remote('fetch', '-q', '--no-tags', '--prune', 'origin', `+${PREFIX}*:${PREFIX}*`).ok;

/** Claims of other copies, for the start of a session. */
export function otherClaims() {
  return refresh() ? known().filter((claim) => !claim.mine) : [];
}

function setDoing(id) {
  const lines = readText(BACKLOG).split('\n');
  const at = lines.findIndex((line) => backlogTasks(`| ID | Milestone | Status |\n${line}`)[0]?.id === id);
  const cells = lines[at].split('|');
  const head = lines.find((line) => /\|\s*ID\s*\|/.test(line)).split('|').map((cell) => cell.trim());
  cells[head.indexOf('Status')] = ' doing ';
  lines[at] = cells.join('|');
  writeText(BACKLOG, lines.join('\n'));
}

export function claim([id], { as, take, release }) {
  const online = git('remote', 'get-url', 'origin').ok;
  if (!id) {
    const list = online && refresh() ? known() : [];
    console.log(list.length ? list.map((c) => `${c.id}: ${c.mine ? 'this copy' : c.by}, for ${c.since}`).join('\n') : 'no claimed task');
    return 0;
  }
  const find = (text) => backlogTasks(text).find((task) => task.id === id);
  const task = /^\w[\w.-]*$/.test(id) && exists(BACKLOG) && find(readText(BACKLOG));
  if (!task) throw new UserError(`${id} is not a task in ${BACKLOG}`);
  const ref = `${PREFIX}${id}`;

  if (release) {
    if (!online) return 0;
    if (!refresh()) throw new UserError(`could not release ${id}: the remote cannot be reached. Try again, or write into handoff.md that the next copy may take it`);
    const own = known().filter((c) => c.mine && c.id === id);
    if (own.length === 0) throw new UserError(`${id} is not held by this copy`);
    if (!giveUp(own)) throw new UserError(`could not release ${id}: the remote refused it. Write into handoff.md that the next copy may take it`);
    console.log(`released ${id}`);
    return 0;
  }

  if (online && remote('fetch', '-q', 'origin', 'main').ok) {
    const onMain = find(git('show', `origin/main:${BACKLOG}`).out);
    if (onMain?.status.startsWith('done')) throw new UserError(`${id} is already done on main. Run: git pull --rebase`);
  }
  if (task.status.startsWith('done')) throw new UserError(`${id} is already done`);

  if (online) reserve(id, ref, as, take);
  if (!task.status.startsWith('doing')) setDoing(id);
  console.log(`claimed ${id}`);
  return 0;
}

function reserve(id, ref, as, take) {
  const alone = (reason) => console.warn(`warning: other copies cannot see this claim: ${reason}. Do not start a second agent now.`);
  const copy = copyId();
  if (!copy) return alone('this session may not write to .git');
  const by = String(as ?? provider()).replace(/[^\w .-]/g, '').slice(0, 40) || 'an agent';
  const tree = capture('git', ['mktree'], { input: '' }).out;
  // A fixed author: a new machine may have no name for commits yet, and the claim needs none.
  const commit = tree && git('-c', 'user.name=agent', '-c', 'user.email=agent@localhost', 'commit-tree', tree, '-m', `${by} [${copy}]`).out;
  // An empty name before the colon would delete the claim of another copy.
  if (!/^[0-9a-f]{40,64}$/.test(commit)) return alone('git could not write it');

  const pushed = remote('push', '-q', 'origin', `${commit}:${ref}`);
  if (pushed.ok) { git('update-ref', ref, commit); return undefined; }
  const holder = refresh() && known().find((c) => c.id === id);
  if (!holder) return alone(`the remote did not accept it (${pushed.err.split('\n')[0]})`);
  if (holder.mine) return undefined;
  if (!take) throw new UserError(`${id} is held by ${holder.by} in another copy, for ${holder.since}. Take the next task. Only if that session has ended: ai claim ${id} --take`);
  const taken = remote('push', '-q', `--force-with-lease=${ref}:${holder.sha}`, 'origin', `${commit}:${ref}`);
  if (!taken.ok) throw new UserError(`${id} changed its holder just now. Look again: ai claim`);
  git('update-ref', ref, commit);
  return undefined;
}

/** Returns whether the remote accepted all of it. */
function giveUp(claims) {
  let done = true;
  for (const { ref, sha } of claims) {
    // The lease keeps the claim of a copy that took the task over in the meantime.
    if (remote('push', '-q', `--force-with-lease=${ref}:${sha}`, 'origin', `:${ref}`).ok) git('update-ref', '-d', ref);
    else done = false;
  }
  return done;
}

/** After a push: tasks that this copy finished or blocked are free again. A `todo` proves nothing: a fix may be pushed
 *  while the task, with its line in the backlog, is in the stash. */
export function releaseFinished() {
  const mine = known().filter((c) => c.mine);
  if (mine.length === 0 || !exists(BACKLOG)) return;
  const tasks = backlogTasks(readText(BACKLOG));
  giveUp(mine.filter((c) => /^(done|blocked)/.test(tasks.find((task) => task.id === c.id)?.status ?? '')));
}
