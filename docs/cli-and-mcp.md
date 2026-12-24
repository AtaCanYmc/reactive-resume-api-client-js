[Back to the documentation index](README.md)

# CLI and MCP server

## CLI

```bash
brew install AtaCanYmc/tap/rxresume-js
rxresume setup
rxresume health
```

`rxresume setup` asks for your instance address and API key, saves them to `.env` in the current directory, tests the connection, and prints an MCP configuration.

### Run it from an npm install

In version 1.4.0, `rxresume` exits without output when it is started through an npm bin link. That includes `npx`, npm scripts, and global installs. Run the entry file instead:

```bash
npm install reactive-resume-api-client-js
node node_modules/reactive-resume-api-client-js/dist/cli/index.js health
```

The Homebrew formula is not affected.

### Commands

| Command | Description |
| :--- | :--- |
| `rxresume setup` | Save the connection to `.env` and print an MCP configuration |
| `rxresume health` | Check the server, database, storage, and Redis |
| `rxresume resumes list` | List resumes |
| `rxresume resumes get <id>` | Get one resume |
| `rxresume resumes create <title>` | Create a resume |
| `rxresume resumes delete <id>` | Delete a resume. It does not ask for confirmation |
| `rxresume cover-letters list` | List cover letters |
| `rxresume cover-letters create <title>` | Create a cover letter |
| `rxresume documents counts` | Count resumes, cover letters, and trashed documents |
| `rxresume career facts` | List career facts |
| `rxresume mcp` | Start the [MCP server](#mcp-server) |

### Configuration

| Flag | Environment variable | Default |
| :--- | :--- | :--- |
| `-u`, `--url <url>` | `RXRESUME_URL` | `http://localhost:3000` |
| `-k`, `--api-key <key>` | `RXRESUME_API_KEY` | None |
| `-t`, `--token <token>` | `RXRESUME_TOKEN` | None |
| `-h`, `--help` | None | None |

Flags take priority over environment variables, which take priority over `.env` in the current directory. Prefer `.env` or environment variables for credentials, because flags end up in your shell history.

### Scripting

Except for `setup` and `mcp`, commands print JSON to `stdout`, so you can pipe them to [`jq`](https://jqlang.org/):

```bash
rxresume resumes list | jq -r '.[] | [.id, .name] | @tsv'
```

The exit code is `0` on success. It is not `0` for an unknown command, a missing argument, or a failed request.

## MCP server

`rxresume mcp` speaks JSON-RPC 2.0 over `stdin` and `stdout`, using MCP protocol version `2024-11-05`. It implements `initialize`, `tools/list`, and `tools/call`.

### Connect a client

Most clients, including Claude Desktop and Cursor, read this configuration format:

```json
{
  "mcpServers": {
    "reactive-resume": {
      "command": "rxresume",
      "args": ["mcp"],
      "env": {
        "RXRESUME_URL": "https://rxresu.me",
        "RXRESUME_API_KEY": "your-api-key"
      }
    }
  }
}
```

This expects the Homebrew install. For an npm install, use `"command": "node"` and `"args": ["/absolute/path/to/node_modules/reactive-resume-api-client-js/dist/cli/index.js", "mcp"]`.

Restart the client, then ask it to check the Reactive Resume connection. It should call `setup_status`.

### Tools

| Tool | Arguments | Description |
| :--- | :--- | :--- |
| `setup_status` | None | Report the address, authentication type, and whether the server responds. Never returns credentials |
| `health_check` | None | Check the server and its dependencies |
| `list_resumes` | None | List resumes |
| `get_resume` | `id` | Get one resume |
| `create_resume` | `title`, `slug?`, `visibility?` | Create a resume. `visibility` is accepted but not applied yet |
| `list_cover_letters` | None | List cover letters |
| `create_cover_letter` | `title`, `content?` | Create a cover letter |
| `get_document_counts` | None | Count resumes, cover letters, and trashed documents |
| `list_career_facts` | `applicationId?` | List career facts |

No tool updates or deletes existing data. If a request fails, the tool result has `isError: true` and contains the message.

### Check it by hand

```bash
echo '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' | rxresume mcp
```
