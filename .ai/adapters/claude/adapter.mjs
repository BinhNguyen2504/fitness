// Claude Code: https://code.claude.com/docs/en/settings, /sub-agents, /mcp, /hooks
const MODELS = { inherit: 'inherit', fast: 'haiku', strong: 'opus' };

export default function generate(ctx) {
  const files = new Map([
    ['AGENTS.md', ctx.rootInstructions()],
    ['CLAUDE.md', ctx.markNote(`@AGENTS.md\n\n${ctx.overlay('claude', 'claude.md')}\n`)],
    ['.claude/settings.json', ctx.json(ctx.overlayJson('claude', 'settings.json'))],
    ['.mcp.json', ctx.json({ mcpServers: Object.fromEntries(ctx.servers.map((server) => [server.name, mcp(server)])) })],
    ...ctx.skillsInto('.claude/skills'),
  ]);
  for (const { name, data, body } of ctx.agents) {
    const tools = data.access === 'read' ? 'tools: Read, Grep, Glob, Bash\n' : '';
    files.set(`.claude/agents/${name}.md`, ctx.markNote(`---\nname: ${name}\ndescription: ${JSON.stringify(data.description)}\n${tools}model: ${MODELS[data.model]}\n---\n${body}`));
  }
  return files;
}

function mcp(server) {
  if (server.transport === 'stdio') return { command: server.command, args: server.args ?? [] };
  const entry = { type: 'http', url: server.url };
  if (server.env) entry.headers = { [server.header]: `${server.header_prefix ?? ''}\${${server.env}}` };
  return entry;
}
