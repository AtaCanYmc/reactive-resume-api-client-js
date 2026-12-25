import * as readline from "node:readline";
import { RxResumeClient } from "../client.js";

export interface McpToolDefinition {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
}

export const MCP_TOOLS: McpToolDefinition[] = [
  {
    name: "setup_status",
    description: "Check current RxResumeClient configuration and server reachability without exposing credentials.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "health_check",
    description: "Check Reactive Resume server health and dependency statuses.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "list_resumes",
    description: "List all resumes for the authenticated user.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "get_resume",
    description: "Get a specific resume by ID.",
    inputSchema: {
      type: "object",
      properties: { id: { type: "string", description: "Resume ID" } },
      required: ["id"],
    },
  },
  {
    name: "create_resume",
    description: "Create a new resume.",
    inputSchema: {
      type: "object",
      properties: {
        title: { type: "string", description: "Resume title" },
        slug: { type: "string", description: "Optional URL slug" },
        visibility: { type: "string", enum: ["public", "private"] },
      },
      required: ["title"],
    },
  },
  {
    name: "list_cover_letters",
    description: "List all standalone cover letters.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "create_cover_letter",
    description: "Create a new standalone cover letter.",
    inputSchema: {
      type: "object",
      properties: {
        title: { type: "string", description: "Cover letter title" },
        content: { type: "string", description: "Cover letter content" },
      },
      required: ["title"],
    },
  },
  {
    name: "get_document_counts",
    description: "Get counts of resumes, cover letters, and trashed documents.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "list_career_facts",
    description: "List career facts for the AI career assistant.",
    inputSchema: {
      type: "object",
      properties: { applicationId: { type: "string" } },
    },
  },
];

export async function handleMcpRequest(
  client: RxResumeClient,
  request: { id?: unknown; method: string; params?: Record<string, unknown> }
): Promise<Record<string, unknown>> {
  const { id, method, params } = request;

  if (method === "initialize") {
    return {
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: "2024-11-05",
        capabilities: { tools: {} },
        serverInfo: { name: "reactive-resume-mcp", version: "1.4.2" }, // x-release-please-version
      },
    };
  }

  if (method === "tools/list") {
    return {
      jsonrpc: "2.0",
      id,
      result: { tools: MCP_TOOLS },
    };
  }

  if (method === "tools/call") {
    const toolName = String(params?.name ?? "");
    const args = (params?.arguments ?? {}) as Record<string, unknown>;

    try {
      let result: unknown;
      switch (toolName) {
        case "setup_status": {
          const hasApiKey = Boolean(client.headers["x-api-key"]);
          const hasBearer = Boolean(client.headers["Authorization"]);
          const authType = hasApiKey ? "api-key" : hasBearer ? "bearer" : "none";
          const configured = hasApiKey || hasBearer;
          try {
            const health = await client.health();
            result = { baseUrl: client.baseUrl, authType, configured, reachable: true, health };
          } catch (err) {
            result = {
              baseUrl: client.baseUrl,
              authType,
              configured,
              reachable: false,
              error: err instanceof Error ? err.message : String(err),
              nextStep:
                "Run 'npx -y reactive-resume-api-client-js setup' or configure RXRESUME_URL and RXRESUME_API_KEY in .env / MCP env.",
            };
          }
          break;
        }
        case "health_check":
          result = await client.health();
          break;
        case "list_resumes":
          result = await client.resumes.list();
          break;
        case "get_resume":
          result = await client.resumes.get(String(args.id));
          break;
        case "create_resume":
          result = await client.resumes.create({
            basics: { name: String(args.title ?? args.name ?? "Untitled") },
            slug: args.slug ? String(args.slug) : undefined,
          } as any);
          break;
        case "list_cover_letters":
          result = await client.coverLetters.list();
          break;
        case "create_cover_letter":
          result = await client.coverLetters.create({
            title: String(args.title),
            content: args.content ? String(args.content) : "",
          });
          break;
        case "get_document_counts":
          result = await client.documents.getCounts();
          break;
        case "list_career_facts":
          result = await client.career.listFacts(
            args.applicationId ? String(args.applicationId) : undefined
          );
          break;
        default:
          return {
            jsonrpc: "2.0",
            id,
            error: { code: -32601, message: `Unknown tool: ${toolName}` },
          };
      }

      return {
        jsonrpc: "2.0",
        id,
        result: {
          content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
        },
      };
    } catch (err) {
      return {
        jsonrpc: "2.0",
        id,
        result: {
          isError: true,
          content: [{ type: "text", text: err instanceof Error ? err.message : String(err) }],
        },
      };
    }
  }

  return {
    jsonrpc: "2.0",
    id,
    error: { code: -32601, message: `Method not found: ${method}` },
  };
}

export function startMcpServer(client: RxResumeClient): void {
  const rl = readline.createInterface({ input: process.stdin, terminal: false });
  rl.on("line", async (line: string) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    try {
      const req = JSON.parse(trimmed) as {
        id?: unknown;
        method: string;
        params?: Record<string, unknown>;
      };
      if (req.id === undefined) return; // notification
      const res = await handleMcpRequest(client, req);
      process.stdout.write(JSON.stringify(res) + "\n");
    } catch (err) {
      process.stderr.write(`MCP parse error: ${String(err)}\n`);
    }
  });
}
