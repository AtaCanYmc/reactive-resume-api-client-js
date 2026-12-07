import { describe, it, expect } from "vitest";
import { MockRxResumeClient } from "../src/index.js";
import { handleMcpRequest } from "../src/mcp/server.js";
import { runCli } from "../src/cli/index.js";

describe("MCP Server & CLI", () => {
  it("handles MCP initialize, tools/list, and tools/call", async () => {
    const client = new MockRxResumeClient();
    const initRes = await handleMcpRequest(client, { id: 1, method: "initialize" });
    expect((initRes.result as Record<string, unknown>).protocolVersion).toBe("2024-11-05");

    const listRes = await handleMcpRequest(client, { id: 2, method: "tools/list" });
    expect(((listRes.result as Record<string, unknown>).tools as unknown[]).length).toBeGreaterThan(0);

    const callRes = await handleMcpRequest(client, {
      id: 3,
      method: "tools/call",
      params: { name: "health_check", arguments: {} },
    });
    const content = (callRes.result as { content: Array<{ text: string }> }).content[0].text;
    expect(content).toContain("6.1.1-mock");
  });

  it("runs CLI help and returns 0", async () => {
    const code = await runCli(["--help"]);
    expect(code).toBe(0);
  });
});
