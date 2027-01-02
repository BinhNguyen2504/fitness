import { shell, UserError } from './util.mjs';
import { building, commandsOf, loadProject } from './project.mjs';
import { checkCoverage } from './coverage.mjs';

/** Runs one entry of project.yaml `commands`. */
export async function runCommand(name, extra = []) {
  const commands = commandsOf(loadProject(), name);
  if (commands.length === 0) { console.log(`${name}: not configured in .ai/project.yaml, skipped`); return 0; }
  const suffix = extra.map((arg) => (/^[\w@%+=:,./-]+$/.test(arg) ? arg : JSON.stringify(arg))).join(' ');
  for (const command of commands) {
    const line = suffix ? `${command} ${suffix}` : command;
    console.log(`> ${line}`);
    const { code } = await shell(line);
    if (code !== 0) { console.error(`${name} failed (exit code ${code})`); return 1; }
  }
  return 0;
}

/** Runs all unit tests with coverage and compares the result with the targets. */
export async function runCoverage(extra) {
  const started = Date.now();
  const configured = commandsOf(loadProject(), 'coverage').length > 0;
  return (await runCommand('coverage', extra)) || (configured ? checkCoverage(started) : 0);
}

export async function runTests([level], args) {
  if (level === 'affected') return runCommand('test_affected', args.rest);
  if (level === 'full') {
    if (process.env.CI && building(loadProject())) { console.log('all unit tests: not run yet. Each commit ran those of its feature, and the whole suite waits until the owner says that the product is done (gates.product_done)'); return 0; }
    // From the first milestone close on, CI also holds the coverage targets. Coverage may leave a part of the product out,
    // so it comes after the full unit tests and does not replace them.
    return (await runCommand('test_full', args.rest)) || (process.env.CI && loadProject().phase >= 6 ? runCoverage([]) : 0);
  }
  if (level !== 'e2e') throw new UserError('usage: test <affected|full|e2e> [--smoke] [--mobile] [-- arguments]');
  const project = loadProject();
  const { phase } = project;
  if (phase < 7 || building(project)) throw new UserError(`E2E does not run ${phase < 7 ? `in phase ${phase}` : 'yet'}: it waits for phase 7 and for the owner to confirm that the product is done (gates.product_done)`);
  if (args.smoke) {
    if (args.mobile) throw new UserError('the smoke suite is for the web. Mobile E2E runs only after the owner confirms that the product is done');
    return runCommand('e2e_smoke', args.rest);
  }
  if (args.mobile) return runCommand('e2e_mobile', args.rest);
  if (!process.env.CI && phase === 8 && args.rest.length === 0) throw new UserError('after v1 the full E2E suite runs in GitHub Actions. To debug one spec: test e2e -- <spec>');
  return runCommand('e2e_web', args.rest);
}
