// Finds the unit tests that a change can break, for stacks whose test runner cannot do it.
import { posix } from 'node:path';
import { capture, exists, git, readText, shell, UserError, walk } from './util.mjs';

/** Files changed in the working tree or index; in a clean tree, the files of the last commit. */
export function changedFiles() {
  const list = (...args) => git(...args).out.split('\n').filter(Boolean);
  const pending = [...new Set([...list('diff', '--name-only', 'HEAD'), ...list('ls-files', '-o', '--exclude-standard')])];
  return pending.length ? pending : list('diff', '--name-only', 'HEAD~1', 'HEAD');
}

/** `files` maps paths inside the package to their source. */
export function dartTests(files, packageName, changed) {
  const tests = Object.keys(files).filter((file) => file.endsWith('_test.dart')).sort();
  if (changed.some((file) => /^pubspec\.(yaml|lock)$/.test(file))) return tests;
  const importers = {};
  for (const [file, source] of Object.entries(files))
    for (const [, , target] of source.matchAll(/^\s*(?:import|export|part)\s+(['"])(.+?)\1/gm)) {
      const own = `package:${packageName}/`;
      const path = target.startsWith(own) ? `lib/${target.slice(own.length)}` : target.includes(':') ? null : posix.normalize(posix.join(posix.dirname(file), target));
      if (path) (importers[path] ??= []).push(file);
    }
  const reached = new Set();
  const visit = (file) => { if (!reached.has(file)) { reached.add(file); (importers[file] ?? []).forEach(visit); } };
  changed.filter((file) => file.endsWith('.dart')).forEach(visit);
  return tests.filter((file) => reached.has(file));
}

/** `description` is the output of `swift package describe --type json`. */
export function swiftTargets(description, changed) {
  const tests = description.targets.filter((target) => target.type === 'test').map((target) => target.name).sort();
  if (changed.some((file) => /^Package(\.resolved|@.*\.swift|\.swift)$/.test(file))) return tests;
  const reached = new Set();
  const visit = (name) => {
    if (reached.has(name)) return;
    reached.add(name);
    description.targets.filter((target) => target.target_dependencies?.includes(name)).forEach((target) => visit(target.name));
  };
  for (const target of description.targets) if (changed.some((file) => file.startsWith(`${target.path}/`))) visit(target.name);
  return tests.filter((name) => reached.has(name));
}

export async function runAffected([kind, folder = '.']) {
  const prefix = folder === '.' ? '' : `${folder.replace(/\/$/, '')}/`;
  const changed = changedFiles().filter((file) => file.startsWith(prefix)).map((file) => file.slice(prefix.length));
  const inFolder = (command) => shell(prefix ? `cd "${prefix}" && ${command}` : command);
  let names;
  let command;
  if (kind === 'dart') {
    if (!exists(`${prefix}pubspec.yaml`)) throw new UserError(`no pubspec.yaml in ${folder}`);
    const packageName = /^name:\s*(\S+)/m.exec(readText(`${prefix}pubspec.yaml`))?.[1];
    const files = Object.fromEntries(['lib', 'test'].flatMap((dir) => walk(prefix + dir)).filter((f) => f.endsWith('.dart')).map((f) => [f.slice(prefix.length), readText(f)]));
    names = dartTests(files, packageName, changed);
    command = `flutter test ${names.map((name) => `"${name}"`).join(' ')}`;
  } else if (kind === 'swift') {
    const described = capture('swift', ['package', '--package-path', folder, 'describe', '--type', 'json']);
    if (!described.ok) throw new UserError(`swift package describe failed: ${described.err}`);
    names = swiftTargets(JSON.parse(described.out), changed);
    command = `swift test ${names.map((name) => `--filter "^${name}\\."`).join(' ')}`;
  } else throw new UserError('usage: affected <dart|swift> [package folder]');
  if (names.length === 0) { console.log('affected: no unit test depends on this change'); return 0; }
  console.log(`affected: ${names.join(', ')}`);
  return (await inFolder(command)).code;
}
