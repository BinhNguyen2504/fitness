import { git, UserError } from './util.mjs';
import { installHooks } from './setup.mjs';
import { releaseFinished } from './claim.mjs';
import { buildsOnly, loadProject } from './project.mjs';

const ATTEMPTS = 3;

/** Puts the commits of this branch on top of origin/main and pushes them there. It never forces and has no options. */
export function push() {
  installHooks();
  const open = git('status', '--porcelain', '--untracked-files=no').out;
  if (open) throw new UserError(`commit these changes first, then push:\n${open}`);

  for (let attempt = 1; ; attempt++) {
    const fetched = git('fetch', '-q', 'origin', 'main');
    if (!fetched.ok) throw new UserError(`cannot fetch origin/main: ${fetched.err}`);
    const rebased = git('rebase', '-q', 'origin/main');
    if (!rebased.ok) {
      git('rebase', '--abort');
      throw new UserError(`your commits conflict with main, nothing was changed or pushed.\n${rebased.out || rebased.err}\nRun: git pull --rebase origin main, resolve the conflict, then push again`);
    }
    const pushed = git('push', 'origin', 'HEAD:refs/heads/main');
    if (pushed.ok) break;
    // Another agent was faster: take its commits and try again. Every other reason needs a person or a fix.
    const outrun = /fetch first|non-fast-forward|cannot lock ref/.test(pushed.err);
    if (!outrun || attempt === ATTEMPTS) throw new UserError(`the push was refused:\n${pushed.err}`);
  }
  releaseFinished();
  const next = buildsOnly(loadProject()) ? 'GitHub runs nothing for a push here: go on' : 'Now follow it: ai ci watch';
  console.log(`push: main is at ${git('rev-parse', '--short', 'HEAD').out}. ${next}`);
  return 0;
}
