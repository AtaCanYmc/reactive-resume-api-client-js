#!/usr/bin/env node
import { parseArgs } from "node:util";
import * as fs from "node:fs";
import * as path from "node:path";
import * as readline from "node:readline/promises";
import { RxResumeClient } from "../client.js";
import { startMcpServer } from "../mcp/server.js";

function upsertEnvContent(existing: string, updates: Record<string, string>): string {
  const lines = existing ? existing.split(/\r?\n/) : [];
  const seen = new Set<string>();
  const next = lines.map((line) => {
    const eq = line.indexOf("=");
    if (eq > 0 && !line.trimStart().startsWith("#")) {
      const key = line.slice(0, eq).trim();
      if (key in updates) {
        seen.add(key);
        return `${key}=${updates[key]}`;
      }
    }
    return line;
  });
  for (const [key, val] of Object.entries(updates)) {
    if (!seen.has(key)) {
      next.push(`${key}=${val}`);
    }
  }
  return next.filter((l, i, arr) => i < arr.length - 1 || l !== "").join("\n") + "\n";
}

export async function runSetupWizard(
  values: { url?: string; "api-key"?: string; token?: string },
  io?: { input: NodeJS.ReadableStream; output: NodeJS.WritableStream }
): Promise<number> {
  const needsPrompt = !values.url || (!values["api-key"] && !values.token);
  const rl = needsPrompt
    ? readline.createInterface({
        input: io?.input ?? process.stdin,
        output: io?.output ?? process.stdout,
      })
    : undefined;

  try {
    const rawUrl =
      values.url ??
      ((await rl?.question("Reactive Resume URL (default: https://rxresu.me): "))?.trim() ||
        "https://rxresu.me");
    const baseUrl = rawUrl.replace(/\/+$/, "");

    let apiKey = values["api-key"];
    let token = values.token;
    if (!apiKey && !token && rl) {
      const entered = (await rl.question("API Key (optional, press Enter to skip): ")).trim();
      if (entered) apiKey = entered;
    }

    const updates: Record<string, string> = { RXRESUME_URL: baseUrl };
    if (apiKey) updates.RXRESUME_API_KEY = apiKey;
    if (token) updates.RXRESUME_TOKEN = token;

    const envPath = path.join(process.cwd(), ".env");
    const existing = fs.existsSync(envPath) ? fs.readFileSync(envPath, "utf8") : "";
    fs.writeFileSync(envPath, upsertEnvContent(existing, updates), { mode: 0o600 });
    console.log(`Saved configuration to ${envPath}`);

    const client = new RxResumeClient({ baseUrl, apiKey, token });
    try {
      const health = await client.health();
      console.log(`Connected: ${health.service} v${health.version ?? "unknown"} (${health.status})`);
    } catch (err) {
      console.warn(
        `Warning: Could not reach ${baseUrl}/api/health (${err instanceof Error ? err.message : String(err)})`
      );
    }

    console.log("\nMCP Client Configuration:");
    console.log(
      JSON.stringify(
        {
          mcpServers: {
            "reactive-resume": {
              command: "npx",
              args: ["-y", "reactive-resume-api-client-js", "mcp"],
              env: {
                RXRESUME_URL: baseUrl,
                ...(apiKey ? { RXRESUME_API_KEY: "${RXRESUME_API_KEY}" } : {}),
                ...(token ? { RXRESUME_TOKEN: "${RXRESUME_TOKEN}" } : {}),
              },
            },
          },
        },
        null,
        2
      )
    );
    return 0;
  } finally {
    rl?.close();
  }
}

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
  setup                           Interactive setup wizard (.env + MCP config)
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

  if (cmd === "setup" || cmd === "init") {
    return runSetupWizard(values);
  }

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

/** npm starts the CLI through a symlink (`.bin/rxresume`), so resolve it before comparing. */
function isCliEntry(scriptPath: string | undefined): boolean {
  if (!scriptPath) return false;
  try {
    return /[\\/]cli[\\/]index\.[jt]s$/.test(fs.realpathSync(scriptPath));
  } catch {
    return false;
  }
}

if (isCliEntry(process.argv[1])) {
  runCli(process.argv.slice(2)).then((code) => {
    if (code !== 0) process.exit(code);
  });
}
