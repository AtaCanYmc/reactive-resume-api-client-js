<p align="center">
  <img src="assets/banner.png" alt="Reactive Resume TypeScript SDK" width="100%" />
</p>

# reactive-resume-api-client-js

[English](README.md) | [Türkçe](docs/translations/README.tr.md)

[![npm version](https://img.shields.io/npm/v/reactive-resume-api-client-js.svg)](https://www.npmjs.com/package/reactive-resume-api-client-js)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D20-brightgreen.svg)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/types-TypeScript-blue.svg)](https://www.typescriptlang.org/)
[![Homebrew](https://img.shields.io/badge/homebrew-rxresume--js-orange.svg)](https://github.com/AtaCanYmc/homebrew-tap)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![CI](https://github.com/AtaCanYmc/reactive-resume-api-client-js/actions/workflows/ci.yml/badge.svg)](https://github.com/AtaCanYmc/reactive-resume-api-client-js/actions/workflows/ci.yml)
[![Deploy Pages](https://github.com/AtaCanYmc/reactive-resume-api-client-js/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/AtaCanYmc/reactive-resume-api-client-js/actions/workflows/deploy-pages.yml)
[![Release](https://github.com/AtaCanYmc/reactive-resume-api-client-js/actions/workflows/release-please.yml/badge.svg)](https://github.com/AtaCanYmc/reactive-resume-api-client-js/actions/workflows/release-please.yml)

TypeScript and JavaScript SDK, CLI (`rxresume`), and MCP server for **Reactive Resume v6.1.1**.

Built on standard `fetch` with dual ESM and CommonJS exports, strict TypeScript declarations, JSON Resume interoperability, and an in-memory mock client for offline testing. Works across Node.js 20+, Bun, Deno, Cloudflare Workers, and modern browsers.

![Reactive Resume JS CLI Demo](assets/demo.gif)

---

## Table of Contents

- [Quick Start (Docker)](#quick-start-docker)
- [Architecture](#architecture)
- [Installation](#installation)
- [Quick Start (SDK)](#quick-start-sdk)
- [Capability Matrix](#capability-matrix)
- [Command-Line Interface (CLI)](#command-line-interface-cli)
- [Model Context Protocol (MCP) Server](#model-context-protocol-mcp-server)
- [JSON Resume Interoperability](#json-resume-interoperability)
- [Offline Testing (`MockRxResumeClient`)](#offline-testing-mockrxresumeclient)
- [Interactive Web Demo](#interactive-web-demo)
- [Documentation](#documentation)
- [Repository Structure](#repository-structure)
- [Development & Verification](#development--verification)
- [License](#license)

---

## Architecture

![Architecture](assets/architecture.svg)

---

## Quick Start (Docker)

Run the interactive demo and API client locally using Docker:

```bash
docker compose up -d
```

Open `http://localhost:3000` in your browser. To stop the container:

```bash
docker compose down
```

---

## Installation

```bash
npm install reactive-resume-api-client-js
```

```bash
# Alternative package managers
pnpm add reactive-resume-api-client-js
yarn add reactive-resume-api-client-js
bun add reactive-resume-api-client-js
```

### Homebrew (CLI)

```bash
brew install AtaCanYmc/tap/rxresume-js
```

### GitHub Packages

```bash
npm install @atacanymc/reactive-resume-api-client-js --registry=https://npm.pkg.github.com
```

### Agent Skill

```bash
npx skills add AtaCanYmc/reactive-resume-api-client-js
```

---

## Quick Start (SDK)

```typescript
import { RxResumeClient } from "reactive-resume-api-client-js";

const client = new RxResumeClient({
  baseUrl: process.env.RXRESUME_URL || "https://rxresu.me",
  apiKey: process.env.RXRESUME_API_KEY,
});

async function main() {
  const health = await client.health();
  console.log(`Server: ${health.service} v${health.version} (${health.status})`);

  const resumes = await client.resumes.list();
  console.log(`Found ${resumes.length} resumes.`);

  const coverLetters = await client.coverLetters.list();
  console.log(`Found ${coverLetters.length} cover letters.`);
}

main().catch(console.error);
```

### CommonJS Usage

```javascript
const { RxResumeClient } = require("reactive-resume-api-client-js");

const client = new RxResumeClient({
  baseUrl: "https://rxresu.me",
  apiKey: process.env.RXRESUME_API_KEY,
});
```

---

## Capability Matrix

| Service Module | Client Property | Key Operations |
| :--- | :--- | :--- |
| **System** | `client.system` / `client.health()` | Health check (`/api/health`), service version, database, storage, and Redis status |
| **Resumes** | `client.resumes` | List, Get, Create, Update, Delete, Import, Export (PDF/DOCX/MD/JSON), Lock/Unlock, Versions, ATS Checks |
| **Cover Letters** | `client.coverLetters` | List, Get, Create, Update, Delete, Export (PDF/DOCX/MD/JSON) |
| **Documents** | `client.documents` | Document counts, Move to Trash, Restore from Trash, Permanent Purge |
| **Custom Domain** | `client.customDomain` | Get, Set, Verify DNS, Delete custom domain mapping |
| **Applications** | `client.applications` | List, Get, Create, Delete, Close, Stage Summary, Kanban Lanes, Tags, Bulk Import |
| **Files** | `client.files` | Upload user assets (avatars, attachments), Delete file from storage |
| **Career** | `client.career` | Global career profile get/update, Career facts list/create/delete |
| **Auth** | `client.auth` | List Providers, Export Account, Delete Account |
| **Statistics** | `client.statistics` | Overview, Users Count, GitHub Stars, Resumes Count |
| **Agent** | `client.agent` | List/Create/Archive Threads, Send Message, Stop Run, Stream Resume, Revert Actions |
| **AI Providers** | `client.aiProviders` | List, Create, Update, Delete, Test Provider Connection |
| **AI Functions** | `client.ai` | Parse PDF, Parse DOCX, Chat, Analyze Resume |
| **Feature Flags** | `client.flags` | List server-side feature flags |

---

## Command-Line Interface (CLI)

The package exposes the `rxresume` binary:

```bash
npx rxresume --help
```

| Command | Description |
| :--- | :--- |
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

Configure authentication via flags (`-u`, `-k`, `-t`) or environment variables (`RXRESUME_URL`, `RXRESUME_API_KEY`, `RXRESUME_TOKEN`).

---

## Model Context Protocol (MCP) Server

Start the built-in JSON-RPC 2.0 MCP server over stdio:

```bash
RXRESUME_URL="https://rxresu.me" RXRESUME_API_KEY="your-key" npx rxresume mcp
```

Exposed tools: `health_check`, `list_resumes`, `get_resume`, `create_resume`, `list_cover_letters`, `create_cover_letter`, `get_document_counts`, `list_career_facts`.

---

## JSON Resume Interoperability

Convert between Reactive Resume `ResumeData` and the standard [JSON Resume](https://jsonresume.org/schema/) format:

```typescript
import { validateJsonResume, toJsonResume, fromJsonResume } from "reactive-resume-api-client-js";

const resumeData = fromJsonResume({
  basics: { name: "Ada Lovelace", email: "ada@example.com" },
  work: [{ name: "Analytical Engine", position: "Lead" }],
});

const jsonResume = toJsonResume(resumeData);
const { valid, errors } = validateJsonResume(jsonResume);
```

---

## Offline Testing (`MockRxResumeClient`)

Use `MockRxResumeClient` to run unit tests without a live Reactive Resume server:

```typescript
import { MockRxResumeClient } from "reactive-resume-api-client-js";

const client = new MockRxResumeClient();
const resume = await client.resumes.create({ basics: { name: "Test User" } });
const counts = await client.documents.getCounts();
```

---

## Interactive Web Demo

An interactive browser-based dashboard and workbench are included under [`demo/web/`](demo/web) ([`index.html`](demo/web/index.html) and [`workbench.html`](demo/web/workbench.html)). Run it locally with:

```bash
npm run preview:demo
```

---

## Documentation

| Guide | Description |
| :--- | :--- |
| [Documentation Index](docs/README.md) | Central documentation hub and architecture summary |
| [API Reference](docs/api-reference.md) | `RxResumeClient` options, error hierarchy, and all 14 API modules |
| [CLI & MCP Server](docs/cli-and-mcp.md) | `rxresume` CLI commands, flags, and MCP stdio server setup |
| [JSON Resume & Testing](docs/json-resume-and-testing.md) | JSON Resume conversion and offline testing with `MockRxResumeClient` |
| [Agent Skill](docs/agent-skill.md) | Installing and using [`skills/reactive-resume/`](skills/reactive-resume/README.md) |

---

## Repository Structure

```text
.
├── bruno/                    # Bruno API collection and environments
├── demo/                     # Interactive web demo and mock backend
├── docs/                     # Guides, API reference, and translations
├── skills/reactive-resume/   # Agent skill (SKILL.md and references)
├── src/                      # TypeScript SDK, CLI, MCP server, and types
└── tests/                    # Vitest unit test suites
```

---

## Development & Verification

```bash
npm run typecheck
npm test
npm run build
```

---

## License

[MIT](LICENSE)
