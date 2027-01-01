// Google Antigravity: https://antigravity.google/docs (agents, hooks, MCP, environment)
const MODELS = { inherit: 'inherit', fast: 'flash', strong: 'pro' };
// Only these exact names are valid. An unknown tool name can make an agent hang.
const READ = ['read_file', 'run_command', 'search_web'];
const WRITE = ['read_file', 'edit_file', 'write_file', 'run_command', 'search_web'];

export default function generate(ctx) {
  // Whether ${VAR} is expanded in this file is not documented (ADR 0001, U6), so servers with a secret are left out.
  const servers = ctx.servers.filter((server) => !server.env);
  const files = new Map([
    ['AGENTS.md', ctx.rootInstructions()],
    ['.agents/hooks.json', ctx.json(ctx.overlayJson('antigravity', 'hooks.json'))],
    ['.agents/environment.json', ctx.json(ctx.overlayJson('antigravity', 'environment.json'))],
    ['.agents/mcp_config.json', ctx.json({ mcpServers: Object.fromEntries(servers.map((server) => [server.name, mcp(server)])) })],
    ...ctx.skillsInto('.agents/skills'),
  ]);
  for (const { name, data, body } of ctx.agents) {
    const tools = (data.access === 'read' ? READ : WRITE).map((tool) => `  - ${tool}`).join('\n');
    files.set(`.agents/agents/${name}.md`, ctx.markNote(`---\nname: ${name}\ndescription: ${JSON.stringify(data.description)}\nmodel: ${MODELS[data.model]}\nsubagent: true\ntools:\n${tools}\n---\n${body}`));
  }
  return files;
}

const mcp = (server) => (server.transport === 'stdio' ? { command: server.command, args: server.args ?? [] } : { serverUrl: server.url });
