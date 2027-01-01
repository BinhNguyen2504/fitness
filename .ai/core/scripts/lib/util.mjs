import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { isUtf8 } from 'node:buffer';
import { spawn, spawnSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..');
export const CLI = '.ai/core/scripts/ai.mjs';

/** An expected problem: printed without a stack trace. */
export class UserError extends Error {}

export const at = (file) => join(ROOT, file);
export const exists = (file) => existsSync(at(file));
export const lf = (text) => text.replace(/\r\n/g, '\n');
export const readText = (file) => lf(readFileSync(at(file), 'utf8'));
/** The text of a file, or its bytes if it is not text, such as an image in a skill. */
export function readContent(file) {
  const bytes = readFileSync(at(file));
  return isUtf8(bytes) ? lf(bytes.toString('utf8')) : bytes;
}
export const sameContent = (file, content) => (Buffer.isBuffer(content) ? readFileSync(at(file)).equals(content) : readText(file) === content);
export function writeText(file, text) {
  mkdirSync(dirname(at(file)), { recursive: true });
  writeFileSync(at(file), text);
}

/** All files below a folder as sorted paths with forward slashes, relative to the repository root. */
export function walk(folder) {
  if (!exists(folder)) return [];
  return readdirSync(at(folder)).sort().flatMap((name) => {
    const file = `${folder}/${name}`;
    if (name === '.DS_Store' || name === '.gitkeep') return [];
    return statSync(at(file)).isDirectory() ? walk(file) : [file];
  });
}

export function capture(command, args, options = {}) {
  const result = spawnSync(command, args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, ...options });
  return { ok: result.status === 0, code: result.status, out: (result.stdout ?? '').trimEnd(), err: (result.stderr ?? '').trimEnd() };
}
// Without this setting git prints names with accents as octal codes in quotes, which matches no path.
export const git = (...args) => capture('git', ['-c', 'core.quotePath=false', ...args]);

/** Git passes these to hooks. A test that calls git in another folder would then write to this repository. */
function withoutGitVariables() {
  const env = { ...process.env };
  for (const name of ['GIT_DIR', 'GIT_INDEX_FILE', 'GIT_WORK_TREE', 'GIT_PREFIX']) delete env[name];
  return env;
}

/** Runs a shell command. Streams its output, or collects it when `quiet` is set. */
export function shell(command, { quiet = false } = {}) {
  return new Promise((done) => {
    const child = spawn(command, { cwd: ROOT, env: withoutGitVariables(), shell: true, stdio: quiet ? ['ignore', 'pipe', 'pipe'] : 'inherit' });
    let out = '';
    child.stdout?.on('data', (chunk) => { out += chunk; });
    child.stderr?.on('data', (chunk) => { out += chunk; });
    child.on('error', (error) => done({ code: 1, out: String(error) }));
    child.on('close', (code) => done({ code: code ?? 1, out }));
  });
}

/** Parses `--key value`, `--flag` and positional arguments. Everything after `--` goes to `rest`. */
export function parseArgs(argv, flags = []) {
  const args = { _: [], rest: [] };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--') { args.rest = argv.slice(i + 1); break; }
    if (!argv[i].startsWith('--')) { args._.push(argv[i]); continue; }
    const key = argv[i].slice(2);
    if (flags.includes(key)) args[key] = true;
    else if (i + 1 < argv.length) args[key] = argv[++i];
    else throw new UserError(`--${key} needs a value`);
  }
  return args;
}
