[Back to the documentation index](README.md)

# Agent skill

The skill in [`skills/reactive-resume/`](../skills/reactive-resume/SKILL.md) teaches coding agents such as Claude Code, Cursor, and Antigravity how to use the SDK, the CLI, and the MCP server. It also tells them how to handle credentials and when to ask before deleting something.

## Install

```bash
npx skills add AtaCanYmc/reactive-resume-api-client-js
```

You can also copy or symlink `skills/reactive-resume` into your agent's skills directory.

## Skill or MCP server?

| | Skill | MCP server |
| :--- | :--- | :--- |
| Gives the agent | Instructions | Tools it can call |
| Use it to | Write code that uses the SDK | Work with your resumes in a conversation |
| Needs an API key | No | Yes |

They work well together. See [Connect a client](cli-and-mcp.md#connect-a-client) to set up the server.

## Contents

| File | Purpose |
| :--- | :--- |
| [`SKILL.md`](../skills/reactive-resume/SKILL.md) | Main instructions, safety rules, and troubleshooting |
| [`references/api-modules.md`](../skills/reactive-resume/references/api-modules.md) | Method signatures for all 14 modules |
| [`README.md`](../skills/reactive-resume/README.md) | Overview for people |
