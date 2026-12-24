<p align="center">
  <a href="https://atacanymc.com.tr/reactive-resume-api-client-js/"><img src="assets/banner.png" alt="Reactive Resume for TypeScript: SDK, CLI and MCP server" width="100%" /></a>
</p>

<h1 align="center">reactive-resume-api-client-js</h1>

<p align="center">
  Unofficial TypeScript SDK, <code>rxresume</code> CLI, and MCP server for <a href="https://rxresu.me">Reactive Resume</a> v6.1.1.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/reactive-resume-api-client-js"><img src="https://img.shields.io/npm/v/reactive-resume-api-client-js?color=1d3fd1" alt="npm version" /></a>
  <a href="https://github.com/AtaCanYmc/reactive-resume-api-client-js/actions/workflows/ci.yml"><img src="https://github.com/AtaCanYmc/reactive-resume-api-client-js/actions/workflows/ci.yml/badge.svg" alt="CI status" /></a>
  <a href="https://nodejs.org/"><img src="https://img.shields.io/node/v/reactive-resume-api-client-js?color=1d3fd1" alt="Supported Node.js version" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/npm/l/reactive-resume-api-client-js?color=1d3fd1" alt="MIT license" /></a>
</p>

<p align="center">
  <a href="https://atacanymc.com.tr/reactive-resume-api-client-js/">Website</a> |
  <a href="docs/getting-started.md">Getting started</a> |
  <a href="docs/api-reference.md">API reference</a> |
  <a href="https://atacanymc.com.tr/reactive-resume-api-client-js/workbench.html">Workbench</a> |
  <a href="docs/translations/README.tr.md">Türkçe</a>
</p>

---

```typescript
import { writeFile } from "node:fs/promises";
import { RxResumeClient } from "reactive-resume-api-client-js";

const client = new RxResumeClient({
  baseUrl: "https://rxresu.me",
  apiKey: process.env.RXRESUME_API_KEY,
});

for (const resume of await client.resumes.list()) {
  await writeFile(`${resume.slug}.pdf`, await client.resumes.downloadPdf(resume.id));
}
```

- **Typed client.** 14 modules cover resumes, cover letters, job applications, career facts, AI features, and instance administration.
- **Runs on `fetch`.** The client bundle imports no packages. It ships as ESM and CommonJS for Node.js 20.12+, Bun, Deno, Cloudflare Workers, and browsers.
- **Typed errors.** Failed requests throw `AuthenticationError`, `NotFoundError`, or `ReactiveResumeAPIError` with the status code and response body attached.
- **Testable offline.** `MockRxResumeClient` keeps resumes and cover letters in memory, so unit tests need no server.
- **Portable data.** Convert to and from [JSON Resume](https://jsonresume.org/schema/).

## Contents

- [Install](#install)
- [Use the SDK](#use-the-sdk)
- [Use the CLI](#use-the-cli)
- [Connect an AI assistant](#connect-an-ai-assistant)
- [Test without a server](#test-without-a-server)
- [Convert JSON Resume](#convert-json-resume)
- [API modules](#api-modules)
- [Architecture](#architecture)
- [Run the demo](#run-the-demo)
- [Documentation](#documentation)
- [Contributing](#contributing)

## Install

```bash
npm install reactive-resume-api-client-js
```

`pnpm add`, `yarn add`, and `bun add` work the same way. To run the command line without installing it:

```bash
npx -y reactive-resume-api-client-js --help
```

To get a permanent `rxresume` command, install it with npm or Homebrew:

```bash
npm install -g reactive-resume-api-client-js
# or
brew install AtaCanYmc/tap/rxresume-js
```

The package is also published to GitHub Packages as `@atacanymc/reactive-resume-api-client-js`.

## Use the SDK

Create an API key in Reactive Resume under **Settings, API Keys**, then export it:

```bash
export RXRESUME_API_KEY="your-api-key"
```

```typescript
import {
  AuthenticationError,
  NotFoundError,
  RxResumeClient,
} from "reactive-resume-api-client-js";

const client = new RxResumeClient({
  baseUrl: "https://rxresu.me", // or your self-hosted instance
  apiKey: process.env.RXRESUME_API_KEY,
  timeout: 10_000,
});

try {
  const resume = await client.resumes.get("resume-id");
  console.log(resume.name, resume.updatedAt);
} catch (error) {
  if (error instanceof AuthenticationError) console.error("Check your API key.");
  else if (error instanceof NotFoundError) console.error("No resume has that ID.");
  else throw error;
}
```

CommonJS works too: `const { RxResumeClient } = require("reactive-resume-api-client-js")`.

Browsers can only call an instance that allows cross-origin requests. See [Runtimes](docs/getting-started.md#runtimes).

## Use the CLI

![Terminal recording of rxresume commands](assets/demo.gif)

```bash
rxresume setup              # save the URL and API key to .env
rxresume health             # check the server and its dependencies
rxresume resumes list       # print resumes as JSON
rxresume documents counts   # count resumes, cover letters, and trash
```

Without a permanent install, replace `rxresume` with `npx -y reactive-resume-api-client-js`. Every command prints JSON. The [CLI guide](docs/cli-and-mcp.md) lists all commands and flags.

## Connect an AI assistant

`rxresume mcp` serves nine [Model Context Protocol](https://modelcontextprotocol.io) tools over stdio. Add this to your MCP client configuration:

```json
{
  "mcpServers": {
    "reactive-resume": {
      "command": "npx",
      "args": ["-y", "reactive-resume-api-client-js", "mcp"],
      "env": {
        "RXRESUME_URL": "https://rxresu.me",
        "RXRESUME_API_KEY": "your-api-key"
      }
    }
  }
}
```

Coding agents can also install the [agent skill](docs/agent-skill.md), which teaches them the SDK, CLI, and MCP tools:

```bash
npx skills add AtaCanYmc/reactive-resume-api-client-js
```

## Test without a server

```typescript
import { MockRxResumeClient } from "reactive-resume-api-client-js";

const client = new MockRxResumeClient();

await client.resumes.create({ title: "Platform Engineer" });
const counts = await client.documents.getCounts();
// { resumes: 1, coverLetters: 0, trashed: 0 }
```

The mock covers `system`, `resumes`, `coverLetters`, and `documents`. [What it does and does not simulate](docs/json-resume-and-testing.md#mockrxresumeclient).

## Convert JSON Resume

```typescript
import { fromJsonResume, toJsonResume, validateJsonResume } from "reactive-resume-api-client-js";

const data = fromJsonResume({
  basics: { name: "Ada Lovelace", email: "ada@example.com" },
  work: [{ name: "Analytical Engine", position: "Programmer" }],
});

const { valid, errors } = validateJsonResume(toJsonResume(data));
```

Some fields, including dates, are not carried across. Check the [field mapping](docs/json-resume-and-testing.md#field-mapping) before relying on a round trip.

## API modules

| Property | What it covers |
| :--- | :--- |
| [`client.resumes`](docs/api-reference.md#clientresumes) | Create, read, update, delete, import, duplicate, lock, password-protect, PDF download, versions, statistics |
| [`client.coverLetters`](docs/api-reference.md#clientcoverletters) | Create, read, update, delete, export as PDF, DOCX, Markdown, or JSON |
| [`client.documents`](docs/api-reference.md#clientdocuments) | Counts, trash, restore, permanent delete |
| [`client.files`](docs/api-reference.md#clientfiles) | Upload and delete assets |
| [`client.applications`](docs/api-reference.md#clientapplications) | Track job applications, tags, pipeline statistics, bulk import |
| [`client.career`](docs/api-reference.md#clientcareer) | Career profile and career facts |
| [`client.agent`](docs/api-reference.md#clientagent) | AI agent threads, messages, attachments, reverting actions |
| [`client.aiProviders`](docs/api-reference.md#clientaiproviders) | Configure and test AI providers |
| [`client.ai`](docs/api-reference.md#clientai) | Parse PDF and DOCX files, chat, analyze a resume |
| [`client.auth`](docs/api-reference.md#clientauth) | List providers, export or delete the account |
| [`client.customDomain`](docs/api-reference.md#clientcustomdomain) | Set, verify, and remove a custom domain |
| [`client.system`](docs/api-reference.md#clientsystem) | Server, database, storage, and Redis health |
| [`client.statistics`](docs/api-reference.md#clientstatistics) | User, resume, and GitHub star counts |
| [`client.flags`](docs/api-reference.md#clientflags) | Server feature flags |

## Architecture

![Apps, the CLI, and MCP clients call RxResumeClient, which sends every module's requests through one fetch pipeline to the Reactive Resume API](assets/architecture.svg)

Every module sends its requests through one method on `RxResumeClient`. Authentication headers, timeouts, and error mapping live there and behave the same for all 14 modules.

## Run the demo

The [hosted workbench](https://atacanymc.com.tr/reactive-resume-api-client-js/workbench.html) runs in the browser on mock data. To run it locally with a mock API:

```bash
docker compose up -d
```

Open `http://localhost:3000`. Stop it with `docker compose down`. Without Docker, clone the repository and run `npm install && npm run demo`.

## Documentation

| Guide | Read it to |
| :--- | :--- |
| [Getting started](docs/getting-started.md) | Install, authenticate, make a first request, and fix common errors |
| [Recipes](docs/recipes.md) | Back up resumes, download PDFs, import JSON Resume, and call unwrapped endpoints |
| [API reference](docs/api-reference.md) | Look up client options, errors, and every method |
| [CLI and MCP server](docs/cli-and-mcp.md) | Script Reactive Resume or connect an AI assistant |
| [JSON Resume and testing](docs/json-resume-and-testing.md) | See field mappings and mock client behavior |
| [Agent skill](docs/agent-skill.md) | Teach a coding agent to use this package |

A [Bruno](https://www.usebruno.com/) collection for calling the HTTP API by hand is in [`bruno/`](bruno).

## Contributing

```bash
npm install
npm run typecheck && npm test && npm run build
```

Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request, and [ROADMAP.md](ROADMAP.md) for planned work. Report vulnerabilities privately as described in [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE). This is a community project and is not affiliated with Reactive Resume.
