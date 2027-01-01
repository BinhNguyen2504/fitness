import { UserError } from './util.mjs';
import { commandsOf, loadProject } from './project.mjs';
import { runCommand } from './run.mjs';
import { isOutdated } from './ci.mjs';

/** Puts the tested commit into production: backup, database migration, new version. Stops at the first failure. */
export async function deploy({ green }) {
  const project = loadProject();
  const has = (name) => commandsOf(project, name).length > 0;
  if (process.env.GITHUB_ACTIONS !== 'true') throw new UserError('a deployment runs only in GitHub Actions, after the checks and E2E of the same commit are green. To start one by hand: gh workflow run ci.yml -f full=true');
  if (project.phase < 8 || !project.gates?.release) throw new UserError('the owner has not approved the release yet (gates.release), so nothing goes to production');
  if (!has('deploy')) throw new UserError('commands.deploy in .ai/project.yaml is empty');
  if (has('migrate') && !has('backup')) throw new UserError('commands.migrate changes the production database, so commands.backup must not be empty');
  if (isOutdated(green)) throw new UserError(`this commit is older than ${green.slice(0, 7)}, which is newer and was green. To go back to an old version, revert the commits and push`);
  const steps = has('migrate') ? ['backup', 'migrate', 'deploy'] : ['deploy'];
  for (const step of steps) {
    console.log(`deploy: ${step}`);
    if ((await runCommand(step)) !== 0) {
      console.error(`deploy: stopped at ${step}. ${step === 'backup' ? 'Production was not changed.' : 'Production may be partly changed: follow docs/03-specs/runbook.md'}`);
      return 1;
    }
  }
  return 0;
}
