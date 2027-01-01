// Loads the neutral sources and merges core with local. Local wins by name.
import { basename } from 'node:path';
import { exists, readText, walk } from './util.mjs';
import { parseFrontmatter, parseYaml } from './yaml.mjs';

export function skillFolders() {
  const folders = new Map();
  for (const layer of ['.ai/core/skills', '.ai/local/skills'])
    for (const file of walk(layer)) {
      const name = file.slice(layer.length + 1).split('/')[0];
      if (file.slice(layer.length + 1).includes('/')) folders.set(name, `${layer}/${name}`);
    }
  return [...folders].sort(([a], [b]) => (a < b ? -1 : 1)).map(([name, folder]) => ({ name, folder, files: walk(folder) }));
}

export function agents() {
  const found = new Map();
  for (const layer of ['.ai/core/agents', '.ai/local/agents'])
    for (const file of walk(layer).filter((f) => f.endsWith('.md')))
      found.set(basename(file, '.md'), { file, ...parseFrontmatter(readText(file), file) });
  return [...found].sort(([a], [b]) => (a < b ? -1 : 1)).map(([name, agent]) => ({ name, ...agent }));
}

export function catalogue() {
  const servers = {};
  for (const file of ['.ai/core/mcp/servers.yaml', '.ai/local/mcp/servers.yaml'])
    if (exists(file)) Object.assign(servers, parseYaml(readText(file), file).servers ?? {});
  return servers;
}

/** The servers that this project enabled, with URLs resolved. Servers that lack a parameter are left out with a warning. */
export function enabledServers(project) {
  const all = catalogue();
  const servers = [];
  const warnings = [];
  const unknown = [];
  for (const name of project.mcp?.enabled ?? []) {
    const entry = all[name];
    if (!entry) { unknown.push(name); continue; }
    const params = project.mcp?.params?.[name] ?? {};
    const missing = (entry.params ?? []).filter((key) => !params[key]);
    if (missing.length) { warnings.push(`MCP server ${name} is left out: set mcp.params.${name}.${missing[0]} in .ai/project.yaml`); continue; }
    const writable = (project.mcp?.write ?? []).includes(name);
    const template = writable && entry.url_write ? entry.url_write : entry.url;
    const url = template?.replace(/\{(\w+)\}/g, (_, key) => encodeURIComponent(params[key]));
    servers.push({ name, ...entry, url });
  }
  return { servers, warnings, unknown };
}

export const optional = (file) => (exists(file) ? readText(file).trim() : '');
