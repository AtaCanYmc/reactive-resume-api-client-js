# CLI & MCP Server Guide

## `rxresume` CLI

Install globally or run via `npx`:

```bash
npx rxresume --help
```

### Environment Variables

| Variable | Description | Default |
| :--- | :--- | :--- |
| `RXRESUME_URL` | Base URL of your Reactive Resume instance | `http://localhost:3000` |
| `RXRESUME_API_KEY` | API key (`x-api-key` header) | — |
| `RXRESUME_TOKEN` | Bearer token (`Authorization` header) | — |

### Commands

```bash
rxresume health
rxresume resumes list
rxresume resumes get <id>
rxresume resumes create "Senior Engineer"
rxresume resumes delete <id>
rxresume cover-letters list
rxresume cover-letters create "Acme Corp"
rxresume documents counts
rxresume career facts
```

---

## MCP Server (`rxresume mcp`)

The built-in JSON-RPC 2.0 MCP server communicates over `stdin`/`stdout`.

### Claude Desktop / Cursor Configuration

```json
{
  "mcpServers": {
    "reactive-resume": {
      "command": "npx",
      "args": ["rxresume", "mcp"],
      "env": {
        "RXRESUME_URL": "https://rxresu.me",
        "RXRESUME_API_KEY": "your-api-key"
      }
    }
  }
}
```
