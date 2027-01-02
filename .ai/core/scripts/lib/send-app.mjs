import { readFileSync, rmSync, statSync, utimesSync } from 'node:fs';
import { extname } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { at, exists, git, UserError } from './util.mjs';
import { APP_FILES, commandsOf, loadProject, PRODUCT } from './project.mjs';
import { runCommand } from './run.mjs';

const NAMES = { android: 'Android', ios: 'iOS' };
// Telegram accepts files of up to 50 MB from a bot: https://core.telegram.org/bots/api#senddocument
const LIMIT = 50_000_000;
const NOTE = 900; // a caption has at most 1024 characters
const TRIES = 3;

/** Builds an app. Without the old file a failed build leaves nothing that could be sent by mistake. */
export async function buildApp(platform, extra) {
  const project = loadProject();
  const file = project.app_files?.[platform];
  const builds = commandsOf(project, `build_${platform}`).length > 0;
  if (builds && !file?.endsWith(APP_FILES[platform])) throw new UserError(`app_files.${platform} in .ai/project.yaml must name the ${APP_FILES[platform]} file that build_${platform} writes`);
  if (builds) rmSync(at(file), { force: true });
  const code = await runCommand(`build_${platform}`, extra);
  // Build tools write reports after the app. The date of the end of the build keeps them from looking like a later change.
  if (builds && code === 0) {
    if (!exists(file)) throw new UserError(`build_${platform} succeeded, but ${file} is not there. Correct app_files.${platform}`);
    utimesSync(at(file), new Date(), new Date());
  }
  return code;
}

/** Sends a finished app build to the owner's Telegram chat. The owner signs an iOS build and installs it. */
export async function sendApp([platform, ...extra], { note }) {
  if (!Object.hasOwn(NAMES, platform ?? '') || extra.length) throw new UserError('usage: send-app <android|ios> --note "<what to look at>"');
  if (!note?.trim()) throw new UserError('--note is missing: say in the owner\'s language what is new and what to look at');
  if (note.length > NOTE) throw new UserError(`--note has ${note.length} characters, the limit is ${NOTE}`);
  for (const name of ['TELEGRAM_BOT_TOKEN', 'TELEGRAM_CHAT_ID']) if (!process.env[name]) throw new UserError(`${name} is not set. See "Gửi bản build qua Telegram" in .ai/README.md`);

  const project = loadProject();
  const file = project.app_files?.[platform];
  if (!file) throw new UserError(`app_files.${platform} in .ai/project.yaml is empty`);
  if (!exists(file)) throw new UserError(`${file} does not exist: run build_${platform} first`);
  const { size, mtimeMs } = statSync(at(file));
  if (size === 0) throw new UserError(`${file} is empty: run build_${platform} again`);
  // The date of a commit is not enough: a pull can bring a commit that is older than the build and not in it.
  const newer = git('ls-files', '-co', '--exclude-standard', '--', ...PRODUCT).out.split('\n').find((path) => path && path !== file && statSync(at(path), { throwIfNoEntry: false })?.mtimeMs > mtimeMs);
  if (newer) throw new UserError(`${file} is older than ${newer}: run build_${platform} again`);
  // A deleted file leaves no date, its commit does.
  if (Math.ceil(mtimeMs / 1000) < Number(git('log', '-1', '--format=%ct', '--', ...PRODUCT).out)) throw new UserError(`${file} is older than the newest commit: run build_${platform} again`);

  const commit = git('rev-parse', '--short', 'HEAD').out;
  // A build in GitHub Actions starts from a clean commit. What differs there was written by the build itself.
  const extraChanges = process.env.GITHUB_ACTIONS !== 'true' && git('status', '--porcelain', '--', ...PRODUCT).out !== '';
  const text = `${project.name} · ${NAMES[platform]} · ${commit}${extraChanges ? ' + uncommitted changes' : ''} · ${(size / 1e6).toFixed(1)} MB\n\n${note.trim()}`;

  if (size > LIMIT) {
    const { GITHUB_ACTIONS, GITHUB_SERVER_URL, GITHUB_REPOSITORY, GITHUB_RUN_ID } = process.env;
    if (GITHUB_ACTIONS !== 'true' || !GITHUB_RUN_ID) throw new UserError(`${file} has ${(size / 1e6).toFixed(1)} MB, but a bot can send only 50 MB. Make it smaller (see the stack profile), or start app-build.yml in GitHub Actions: it sends a link`);
    await call('sendMessage', { text: `${text}\n\n> 50 MB: ${GITHUB_SERVER_URL}/${GITHUB_REPOSITORY}/actions/runs/${GITHUB_RUN_ID} (Artifacts)` });
    console.log(`send-app: the ${NAMES[platform]} build of ${commit} is too large for Telegram, a link to this run was sent`);
    return 0;
  }
  await call('sendDocument', { caption: text, document: [new Blob([readFileSync(at(file))]), `${project.name}-${commit}${extname(file)}`] });
  console.log(`send-app: the ${NAMES[platform]} build of ${commit} was sent`);
  return 0;
}

async function call(method, fields) {
  const { TELEGRAM_BOT_TOKEN: token, TELEGRAM_CHAT_ID: chat } = process.env;
  let problem;
  for (let attempt = 1; attempt <= TRIES; attempt++) {
    const body = new FormData();
    body.set('chat_id', chat);
    for (const [key, value] of Object.entries(fields)) body.set(key, ...[value].flat());
    let pause = attempt;
    try {
      const response = await fetch(`https://api.telegram.org/bot${token}/${method}`, { method: 'POST', body, signal: AbortSignal.timeout(300_000) });
      const answer = await response.json().catch(() => ({}));
      if (response.ok && answer.ok) return;
      problem = `${response.status} ${answer.description ?? ''}`.trim();
      if (response.status !== 429 && response.status < 500) break;
      pause = Math.min(answer.parameters?.retry_after ?? attempt, 60);
    } catch (error) {
      problem = error.cause?.code ?? error.message;
    }
    if (attempt < TRIES) await wait(pause * 1000);
  }
  // The address contains the token, and an error may repeat the address.
  throw new UserError(`Telegram did not accept the build: ${String(problem).replaceAll(token, '<token>')}\n- 401 or 404: TELEGRAM_BOT_TOKEN is wrong\n- chat not found, or 403: TELEGRAM_CHAT_ID is wrong, or the owner has not pressed Start in the chat with the bot`);
}
