import { chmodSync, rmSync, rmdirSync, statSync } from 'node:fs';
import { dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { at, CLI, exists, readContent, readText, sameContent, UserError, walk, writeText } from './util.mjs';
import { loadProject } from './project.mjs';
import { agents, enabledServers, optional, skillFolders } from './source.mjs';

export const MANIFEST = '.ai/generated.json';
/** Files of an older set-up that "adopt" could not convert. Empty once the adoption is finished. */
export const ADOPTED = '.ai/local/adopted';
export const NOTE = 'GENERATED - edit .ai/ instead, then run: node .ai/core/scripts/ai.mjs sync';
export const json = (value) => `${JSON.stringify(value, null, 2)}\n`;

/** Puts the notice into Markdown without moving frontmatter from the first line. */
export function markNote(markdown) {
  const match = /^(---\n[\s\S]*?\n---\n)([\s\S]*)$/.exec(markdown);
  return match ? `${match[1]}\n<!-- ${NOTE} -->\n\n${match[2].replace(/^\n+/, '')}` : `<!-- ${NOTE} -->\n\n${markdown}`;
}

/** Objects are merged by key and arrays are joined, so a project can add to the boilerplate's settings. */
export function mergeJson(base, extra) {
  if (Array.isArray(base) && Array.isArray(extra)) return [...base, ...extra.filter((item) => !base.includes(item))];
  if (base && extra && typeof base === 'object' && typeof extra === 'object') {
    const result = { ...base };
    for (const key of Object.keys(extra)) result[key] = key in base ? mergeJson(base[key], extra[key]) : extra[key];
    return result;
  }
  return extra;
}

/** What an adapter may use. Adapters return a Map of path to content and never touch the disk. */
function context(project, servers, executable) {
  const overlay = (provider, file) => optional(`.ai/adapters/${provider}/${file}`);
  const overlayJson = (provider, file) => {
    const read = (path) => { const text = optional(path); return text ? JSON.parse(text) : {}; };
    return mergeJson(read(`.ai/adapters/${provider}/${file}`), read(`.ai/local/adapters/${provider}/${file}`));
  };
  return {
    project, servers, agents: agents(), NOTE, json, markNote, overlay, overlayJson,
    rootInstructions() {
      const parts = [optional('.ai/core/instructions.md'), ...project.providers.map((p) => overlay(p, 'agents-overlay.md')), optional('.ai/local/instructions.md')];
      return markNote(`${parts.filter(Boolean).join('\n\n')}\n`);
    },
    skillsInto(target) {
      const files = new Map();
      for (const { name, folder, files: sources } of skillFolders())
        for (const file of sources) {
          const content = readContent(file);
          const goal = `${target}/${name}${file.slice(folder.length)}`;
          files.set(goal, file.endsWith('.md') && !Buffer.isBuffer(content) ? markNote(content) : content);
          if (statSync(at(file)).mode & 0o111) executable.add(goal);
        }
      return files;
    },
  };
}

export async function build() {
  const project = loadProject();
  const { servers, warnings, unknown } = enabledServers(project);
  if (unknown.length) throw new UserError(`unknown MCP server in .ai/project.yaml: ${unknown.join(', ')}`);
  const providers = project.providers ?? [];
  if (providers.length === 0) throw new UserError('.ai/project.yaml: providers is empty');
  const missing = providers.filter((name) => !exists(`.ai/adapters/${name}/adapter.mjs`));
  if (missing.length) throw new UserError(`unknown provider in .ai/project.yaml: ${missing.join(', ')} (no .ai/adapters/<provider>/adapter.mjs)`);
  const executable = new Set();
  const ctx = context(project, servers, executable);
  const files = new Map();
  for (const name of providers) {
    const { default: generate } = await import(pathToFileURL(at(`.ai/adapters/${name}/adapter.mjs`)).href);
    for (const [path, content] of generate(ctx)) files.set(path, content);
  }
  const sorted = new Map([...files].sort(([a], [b]) => (a < b ? -1 : 1)));
  sorted.set(MANIFEST, json({ note: `Written by \`node ${CLI} sync\`. These files are generated from .ai/.`, files: [...sorted.keys()] }));
  return { files: sorted, warnings, project, executable };
}

export const previousFiles = () => (exists(MANIFEST) ? JSON.parse(readText(MANIFEST)).files : []);
/** Folders that hold nothing but generated files, so an extra file there is a mistake. */
export const OWNED = ['.claude/skills', '.claude/agents', '.agents/skills', '.agents/agents', '.codex/agents', '.codex/rules'];
export const strayFiles = (files) => OWNED.filter((folder) => [...files.keys()].some((f) => f.startsWith(`${folder}/`)))
  .flatMap((folder) => walk(folder)).filter((file) => !files.has(file));

export async function sync({ force = false, quiet = false } = {}) {
  const { files, warnings, executable } = await build();
  const previous = new Set(previousFiles());
  const foreign = [...files].filter(([file, text]) => file !== MANIFEST && !previous.has(file) && exists(file) && !sameContent(file, text)).map(([file]) => file);
  if (foreign.length && !force)
    throw new UserError(`these files exist but were not generated:\n  ${foreign.join('\n  ')}\nMove their content into .ai/local/, then run sync --force to replace them.`);

  let written = 0;
  for (const [file, text] of files) if (!exists(file) || !sameContent(file, text)) { writeText(file, text); written++; }
  // Scripts of a skill must stay executable. Windows has no such mode.
  if (process.platform !== 'win32') for (const file of executable) if (!(statSync(at(file)).mode & 0o111)) chmodSync(at(file), 0o755);
  const stale = [...previous].filter((file) => !files.has(file) && exists(file));
  for (const file of stale) {
    rmSync(at(file));
    // Remove folders that became empty. rmdir refuses to delete a folder with content.
    for (let folder = dirname(file); folder !== '.'; folder = dirname(folder)) try { rmdirSync(at(folder)); } catch { break; }
  }
  warnings.forEach((warning) => console.warn(`warning: ${warning}`));
  if (!quiet) console.log(`sync: ${files.size} files, ${written} written, ${stale.length} removed`);
}
