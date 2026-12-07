[Back to Documentation Index](README.md)

# Agent Skill (`skills/reactive-resume`)

This repository ships an Agent Skill at [`skills/reactive-resume/SKILL.md`](../skills/reactive-resume/SKILL.md) for AI coding assistants (Antigravity, Claude Code, Cursor).

## Installation

Install via the Skills CLI:

```bash
npx skills add AtaCanYmc/reactive-resume-api-client-js
```

Or copy or symlink `skills/reactive-resume` into your agent's skills directory.

## Directory Layout

| File | Description |
| :--- | :--- |
| [`skills/reactive-resume/README.md`](../skills/reactive-resume/README.md) | Skill overview and quick setup |
| [`skills/reactive-resume/SKILL.md`](../skills/reactive-resume/SKILL.md) | Primary instructions, surface selection, CLI, MCP, and SDK patterns |
| [`skills/reactive-resume/references/api-modules.md`](../skills/reactive-resume/references/api-modules.md) | Method signatures for all 14 `RxResumeClient` modules |

## Pairing with the MCP Server

The skill works alongside `rxresume mcp`. Configure your assistant's MCP settings to run `npx rxresume mcp` with `RXRESUME_URL` and `RXRESUME_API_KEY` (see [CLI & MCP Server](cli-and-mcp.md)).
