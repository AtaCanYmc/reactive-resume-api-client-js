[Back to Documentation Index](README.md)

# CLI & MCP Server Guide

## `rxresume` CLI

Run via `npx` or install globally / via Homebrew:

```bash
npx rxresume --help
# or via Homebrew:
brew install AtaCanYmc/tap/rxresume-js
```

### Environment Variables

| Variable | Description | Default |
| :--- | :--- | :--- |
| `RXRESUME_URL` | Base URL of your Reactive Resume instance | `http://localhost:3000` |
| `RXRESUME_API_KEY` | API key (`x-api-key` header) | None |
| `RXRESUME_TOKEN` | Bearer token (`Authorization` header) | None |

### Global Options

| Flag | Short | Description |
| :--- | :--- | :--- |
| `--url <url>` | `-u` | Base URL (overrides `RXRESUME_URL`) |
| `--api-key <key>` | `-k` | API key (overrides `RXRESUME_API_KEY`) |
| `--token <token>` | `-t` | Bearer token (overrides `RXRESUME_TOKEN`) |
| `--help` | `-h` | Show help and exit |

### Commands

| Command | Description |
| :--- | :--- |
| `rxresume setup` | Interactive setup wizard (`.env` + MCP config) |
| `rxresume health` | Check server health and dependency statuses |
| `rxresume resumes list` | List all resumes |
| `rxresume resumes get <id>` | Get resume by ID |
| `rxresume resumes create <title>` | Create a new resume |
| `rxresume resumes delete <id>` | Delete a resume |
| `rxresume cover-letters list` | List all standalone cover letters |
| `rxresume cover-letters create <title>` | Create a new cover letter |
| `rxresume documents counts` | Get counts of resumes, cover letters, and trashed items |
| `rxresume career facts` | List career facts |
| `rxresume mcp` | Start the MCP stdio server |

All commands print formatted JSON to `stdout` and exit with code `0` on success or `1` on an unknown command.

---

## MCP Server (`rxresume mcp`)

The built-in JSON-RPC 2.0 MCP server communicates over `stdin`/`stdout` (`protocolVersion: "2024-11-05"`).

Supported JSON-RPC methods:
- `initialize`
- `tools/list`
- `tools/call`

### Exposed MCP Tools

| Tool | Required Arguments | Optional Arguments | Description |
| :--- | :--- | :--- | :--- |
| `setup_status` | None | None | Check client configuration and server reachability without exposing credentials |
| `health_check` | None | None | Check Reactive Resume server health and dependency statuses |
| `list_resumes` | None | None | List all resumes for the authenticated user |
| `get_resume` | `id` (`string`) | None | Get a specific resume by ID |
| `create_resume` | `title` (`string`) | `slug` (`string`), `visibility` (`"public" \| "private"`) | Create a new resume |
| `list_cover_letters` | None | None | List all standalone cover letters |
| `create_cover_letter` | `title` (`string`) | `content` (`string`) | Create a new standalone cover letter |
| `get_document_counts` | None | None | Get counts of resumes, cover letters, and trashed documents |
| `list_career_facts` | None | `applicationId` (`string`) | List career facts for the AI career assistant |

### Client Configuration (Claude Desktop / Cursor / Antigravity)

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

### Manual Verification

You can test the MCP server directly over `stdin`:

```bash
echo '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' | npx rxresume mcp
```
