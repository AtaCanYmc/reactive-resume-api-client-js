#!/usr/bin/env node
import { parseArgs } from "node:util";
import { RxResumeClient } from "../client.js";
import { startMcpServer } from "../mcp/server.js";

function createClient(values: { url?: string; "api-key"?: string; token?: string }): RxResumeClient {
  try {
    (process as unknown as { loadEnvFile?: () => void }).loadEnvFile?.();
  } catch {
    // Ignore missing .env file in working directory
  }
  const baseUrl = values.url ?? process.env.RXRESUME_URL ?? "http://localhost:3000";
  const apiKey = values["api-key"] ?? process.env.RXRESUME_API_KEY;
  const token = values.token ?? process.env.RXRESUME_TOKEN;
  return new RxResumeClient({ baseUrl, apiKey, token });
}

export async function runCli(argv: string[]): Promise<number> {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      url: { type: "string", short: "u" },
      "api-key": { type: "string", short: "k" },
      token: { type: "string", short: "t" },
      help: { type: "boolean", short: "h" },
    },
  });

  if (values.help || positionals.length === 0) {
    console.log(`rxresume - Reactive Resume CLI

Usage:
  rxresume <command> [subcommand] [options]

Commands:
  health                          Check server health
  resumes list                    List resumes
  resumes get <id>                Get resume by ID
  resumes create <title>          Create a new resume
  resumes delete <id>             Delete a resume
  cover-letters list              List cover letters
  cover-letters create <title>    Create a cover letter
  documents counts                Get document counts
  career facts                    List career facts
  mcp                             Start MCP stdio server

Options:
  -u, --url <url>                 Base URL (or RXRESUME_URL)
  -k, --api-key <key>             API key (or RXRESUME_API_KEY)
  -t, --token <token>             Bearer token (or RXRESUME_TOKEN)
  -h, --help                      Show help`);
    return 0;
  }

  const client = createClient(values);
  const [cmd, sub, arg1] = positionals;

  if (cmd === "health") {
    console.log(JSON.stringify(await client.health(), null, 2));
    return 0;
  }

  if (cmd === "mcp") {
    startMcpServer(client);
    return 0;
  }

  if (cmd === "resumes") {
    if (sub === "list") {
      console.log(JSON.stringify(await client.resumes.list(), null, 2));
      return 0;
    }
    if (sub === "get" && arg1) {
      console.log(JSON.stringify(await client.resumes.get(arg1), null, 2));
      return 0;
    }
    if (sub === "create" && arg1) {
      console.log(JSON.stringify(await client.resumes.create({ basics: { name: arg1 } } as any), null, 2));
      return 0;
    }
    if (sub === "delete" && arg1) {
      await client.resumes.delete(arg1);
      console.log(JSON.stringify({ deleted: arg1 }));
      return 0;
    }
  }

  if (cmd === "cover-letters") {
    if (sub === "list") {
      console.log(JSON.stringify(await client.coverLetters.list(), null, 2));
      return 0;
    }
    if (sub === "create" && arg1) {
      console.log(JSON.stringify(await client.coverLetters.create({ title: arg1 }), null, 2));
      return 0;
    }
  }

  if (cmd === "documents" && sub === "counts") {
    console.log(JSON.stringify(await client.documents.getCounts(), null, 2));
    return 0;
  }

  if (cmd === "career" && sub === "facts") {
    console.log(JSON.stringify(await client.career.listFacts(), null, 2));
    return 0;
  }

  console.error(`Unknown command: ${positionals.join(" ")}`);
  return 1;
}

const isMain =
  typeof process !== "undefined" &&
  process.argv[1] &&
  (process.argv[1].endsWith("cli/index.js") || process.argv[1].endsWith("cli/index.ts"));

if (isMain) {
  runCli(process.argv.slice(2)).then((code) => {
    if (code !== 0) process.exit(code);
  });
}
