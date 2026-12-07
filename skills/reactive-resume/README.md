[Back to Root README](../../README.md)

# Reactive Resume Agent Skill

Agent skill definition for `reactive-resume-api-client-js`, providing AI coding assistants with structured instructions for the `rxresume` CLI, the `rxresume mcp` stdio server, and the TypeScript SDK.

## Installation

Install directly using the Skills CLI:

```bash
npx skills add AtaCanYmc/reactive-resume-api-client-js
```

Or copy or symlink `skills/reactive-resume` into your agent's skills directory.

## Directory Contents

| File | Purpose |
| :--- | :--- |
| [`SKILL.md`](SKILL.md) | Primary skill instructions, authentication, CLI flags, MCP tools, and SDK patterns |
| [`references/api-modules.md`](references/api-modules.md) | Complete method reference for all 14 `RxResumeClient` API modules |

## Usage Summary

1. Set `RXRESUME_URL` and `RXRESUME_API_KEY` (or `RXRESUME_TOKEN`).
2. Use `npx rxresume <command>` for shell operations, `npx rxresume mcp` for MCP tool calling, or `RxResumeClient` in TypeScript/JavaScript.
3. Use `MockRxResumeClient` for offline unit tests.
