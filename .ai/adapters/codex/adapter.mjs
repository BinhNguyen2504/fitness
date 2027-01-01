// OpenAI Codex: https://developers.openai.com/codex/ (subagents, MCP, hooks, rules)
export default function generate(ctx) {
  const hash = `# ${ctx.NOTE}\n\n`;
  const files = new Map([
    ['AGENTS.md', ctx.rootInstructions()],
    ['.codex/config.toml', hash + (ctx.servers.map(mcp).join('\n') || '# No MCP server is enabled in .ai/project.yaml.\n')],
    ['.codex/hooks.json', ctx.json(ctx.overlayJson('codex', 'hooks.json'))],
    ['.codex/rules/default.rules', `${hash}${ctx.overlay('codex', 'default.rules')}\n`],
    ...ctx.skillsInto('.agents/skills'),
  ]);
  for (const { name, data, body } of ctx.agents) {
    // Codex cannot limit the tools of one agent, so the limit is written into its instructions.
    const limit = data.access === 'read' ? 'You are read-only: do not create, edit or delete files.\n\n' : '';
    files.set(`.codex/agents/${name}.toml`, `${hash}name = ${text(name)}\ndescription = ${text(data.description)}\ndeveloper_instructions = """\n${(limit + body).trim().replace(/\\/g, '\\\\').replace(/"""/g, '""\\"')}\n"""\n`);
  }
  return files;
}

const text = (value) => JSON.stringify(value);

function mcp(server) {
  const lines = [`[mcp_servers.${server.name}]`];
  if (server.transport === 'stdio') lines.push(`command = ${text(server.command)}`, `args = [${(server.args ?? []).map(text).join(', ')}]`);
  else {
    lines.push(`url = ${text(server.url)}`);
    if (server.env && server.header === 'Authorization') lines.push(`bearer_token_env_var = ${text(server.env)}`);
    else if (server.env) lines.push(`env_http_headers = { ${text(server.header)} = ${text(server.env)} }`);
  }
  return `${lines.join('\n')}\n`;
}
