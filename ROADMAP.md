# Roadmap

## Completed (v1.x)
- Reactive Resume v6.1.1 API coverage (14 modules: `system`, `resumes`, `coverLetters`, `documents`, `customDomain`, `applications`, `files`, `career`, `auth`, `statistics`, `agent`, `aiProviders`, `ai`, `flags`)
- Dual ESM and CommonJS bundles with TypeScript declarations
- Built-in `rxresume` CLI and JSON-RPC 2.0 MCP server (`rxresume mcp`)
- JSON Resume interoperability (`validateJsonResume`, `toJsonResume`, `fromJsonResume`)
- Offline `MockRxResumeClient` for unit testing
- Bruno API collection (`bruno/`)

## Planned
- Streaming SSE helpers for `agent` runs in browser and Node.js
- Interactive CLI prompts for resume and cover letter creation
- Automated integration tests against a live Reactive Resume Docker container in CI
