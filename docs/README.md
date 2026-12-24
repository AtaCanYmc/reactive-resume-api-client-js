[Back to the project README](../README.md)

# Documentation

Guides for the `reactive-resume-api-client-js` SDK, the `rxresume` CLI, and the MCP server. All of them target Reactive Resume v6.1.1.

**New here?** Start with [Getting started](getting-started.md).

| I want to | Guide |
| :--- | :--- |
| Install the SDK and make a first request | [Getting started](getting-started.md) |
| Copy a working script for a common task | [Recipes](recipes.md) |
| Look up a method, option, or error | [API reference](api-reference.md) |
| Use Reactive Resume from a terminal | [CLI](cli-and-mcp.md#cli) |
| Connect Claude, Cursor, or another MCP client | [MCP server](cli-and-mcp.md#mcp-server) |
| Convert to or from JSON Resume | [JSON Resume](json-resume-and-testing.md#json-resume) |
| Write tests without a server | [MockRxResumeClient](json-resume-and-testing.md#mockrxresumeclient) |
| Teach a coding agent to use this package | [Agent skill](agent-skill.md) |

## How it fits together

![Architecture diagram](../assets/architecture.svg)

The CLI and the MCP server are thin layers over `RxResumeClient`. Each module turns a method call into a path and a body, then passes them to `client.request()` or `client.requestBinary()`. Those two methods share one pipeline that adds headers, applies the timeout, calls `fetch`, and maps failures to typed errors.

## Other languages

- [Türkçe README](translations/README.tr.md)
