import { statSync } from 'node:fs';
import { at, exists, readText, ROOT, walk } from './util.mjs';
import { asList, loadProject } from './project.mjs';

const slashes = (path) => path.replaceAll('\\', '/');
const relative = (path) => { const [file, root] = [slashes(path), `${slashes(ROOT)}/`]; return file.startsWith(root) ? file.slice(root.length) : file.replace(/^\.\//, ''); };

/** Reads LCOV (Vitest, Jest, Flutter) or the JSON of "llvm-cov export" (Swift). Returns covered and all lines per file. */
export function readReport(text) {
  const files = new Map();
  if (text.trimStart().startsWith('{')) {
    for (const { files: list } of JSON.parse(text).data ?? [])
      for (const { filename, summary } of list ?? []) files.set(relative(filename), { covered: summary.lines.covered, all: summary.lines.count });
    return files;
  }
  let lines;
  const hits = new Map();
  for (const line of text.split('\n')) {
    if (line.startsWith('SF:')) { const file = relative(line.slice(3).trim()); lines = hits.get(file) ?? new Map(); hits.set(file, lines); }
    const [, number, count] = /^DA:(\d+),(\d+)/.exec(line) ?? [];
    // A file can appear once per test run: a line is covered when one of them reached it.
    if (number && lines) lines.set(number, (lines.get(number) ?? false) || Number(count) > 0);
  }
  for (const [file, seen] of hits) files.set(file, { covered: [...seen.values()].filter(Boolean).length, all: seen.size });
  return files;
}

const percent = ({ covered, all }) => (all === 0 ? 100 : (covered / all) * 100);
const round = (number) => Math.floor(number * 10) / 10;

/** Compares the report with `coverage_targets`. `since` is the time when the coverage command started. */
export function checkCoverage(since) {
  const project = loadProject();
  const targets = Object.entries(project.coverage_targets ?? {});
  if (targets.length === 0) return 0;
  const reports = asList(project.coverage_report);
  const fail = (message) => { console.error(`coverage: ${message}`); return 1; };
  if (reports.length === 0) return fail('coverage_report in .ai/project.yaml is empty, so the targets cannot be checked');
  // Two seconds: some file systems store times without fractions.
  for (const file of reports) if (!exists(file) || statSync(at(file)).mtimeMs < since - 2000) return fail(`${file} was not written by this run. Make commands.coverage write it, or correct coverage_report`);

  const report = new Map(reports.flatMap((file) => [...readReport(readText(file))]));
  let code = 0;
  for (const [name, target] of targets) {
    const folders = asList(project.coverage_paths?.[name]).map((folder) => folder.replace(/\/$/, ''));
    const inside = (path) => folders.some((folder) => path === folder || path.startsWith(`${folder}/`));
    const found = [...report].filter(([path]) => inside(path));
    if (found.length === 0) { code = fail(`${name}: the report has no file in ${folders.join(', ') || 'coverage_paths (empty)'}. It starts with: ${[...report.keys()].slice(0, 3).join(', ') || 'nothing'}`); continue; }
    const actual = percent(found.reduce((sum, [, { covered, all }]) => ({ covered: sum.covered + covered, all: sum.all + all }), { covered: 0, all: 0 }));
    const silent = folders.flatMap(walk).filter((path) => /\.(ts|tsx|js|jsx|mjs|dart|swift)$/.test(path) && !/(\.d\.ts|[._](test|spec|g|freezed)\.\w+)$/.test(path) && !report.has(path));
    if (silent.length) console.warn(`warning: no line of these files was measured: ${silent.slice(0, 10).join(', ')}`);
    if (actual >= target) { console.log(`coverage ${name}: ${round(actual)} %, the target is ${target} %`); continue; }
    const weakest = found.sort((a, b) => percent(a[1]) - percent(b[1])).slice(0, 5).map(([path, lines]) => `  ${round(percent(lines))} %  ${path}`);
    code = fail(`${name} is at ${round(actual)} %, the target is ${target} %. Lowest files:\n${weakest.join('\n')}`);
  }
  return code;
}
