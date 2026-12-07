[Back to Root README](../README.md)

# Documentation

Documentation hub for `reactive-resume-api-client-js`, the TypeScript/JavaScript SDK, `rxresume` CLI, and MCP server for Reactive Resume v6.1.1.

## Guides

| Guide | Description |
| :--- | :--- |
| [API Reference](api-reference.md) | `RxResumeClient` configuration, error hierarchy, and all 14 API modules |
| [CLI & MCP Server](cli-and-mcp.md) | `rxresume` CLI commands, flags, and JSON-RPC 2.0 MCP stdio server setup |
| [JSON Resume & Testing](json-resume-and-testing.md) | JSON Resume v1.0.0 conversion utilities and offline testing with `MockRxResumeClient` |
| [Agent Skill](agent-skill.md) | Installing and using `skills/reactive-resume/` with AI coding assistants |

## Architecture Summary

The SDK is built on standard `fetch` with zero runtime dependencies and dual ESM/CommonJS outputs (`dist/index.js`, `dist/index.cjs`). All 14 API modules are mounted as properties on `RxResumeClient` and share a unified request and error-mapping pipeline.

## Translations

- [Türkçe README](translations/README.tr.md)
