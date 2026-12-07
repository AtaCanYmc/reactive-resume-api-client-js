import { describe, it, expect } from "vitest";
import { MockRxResumeClient } from "../src/index.js";
import { handleMcpRequest } from "../src/mcp/server.js";
import { runCli } from "../src/cli/index.js";

describe("MCP Server Detailed Tool Calls", () => {
  it("executes all supported MCP tools and handles unknown tools/methods", async () => {
    const client = new MockRxResumeClient();

    const created = await handleMcpRequest(client, {
      id: 1,
      method: "tools/call",
      params: { name: "create_resume", arguments: { title: "Staff Eng" } },
    });
    const resumeObj = JSON.parse(
      (created.result as { content: Array<{ text: string }> }).content[0].text
    );
    expect(resumeObj.name).toBe("Staff Eng");

    const listed = await handleMcpRequest(client, {
      id: 2,
      method: "tools/call",
      params: { name: "list_resumes", arguments: {} },
    });
    expect(
      JSON.parse((listed.result as { content: Array<{ text: string }> }).content[0].text)
    ).toHaveLength(1);

    const fetched = await handleMcpRequest(client, {
      id: 3,
      method: "tools/call",
      params: { name: "get_resume", arguments: { id: resumeObj.id } },
    });
    expect(
      JSON.parse((fetched.result as { content: Array<{ text: string }> }).content[0].text).id
    ).toBe(resumeObj.id);

    await handleMcpRequest(client, {
      id: 4,
      method: "tools/call",
      params: { name: "create_cover_letter", arguments: { title: "CL 1", content: "Body" } },
    });
    const clList = await handleMcpRequest(client, {
      id: 5,
      method: "tools/call",
      params: { name: "list_cover_letters", arguments: {} },
    });
    expect(
      JSON.parse((clList.result as { content: Array<{ text: string }> }).content[0].text)
    ).toHaveLength(1);

    const counts = await handleMcpRequest(client, {
      id: 6,
      method: "tools/call",
      params: { name: "get_document_counts", arguments: {} },
    });
    expect(
      JSON.parse((counts.result as { content: Array<{ text: string }> }).content[0].text).resumes
    ).toBe(1);

    const unknownTool = await handleMcpRequest(client, {
      id: 7,
      method: "tools/call",
      params: { name: "nonexistent", arguments: {} },
    });
    expect((unknownTool.error as { code: number }).code).toBe(-32601);

    const unknownMethod = await handleMcpRequest(client, {
      id: 8,
      method: "unknown/method",
    });
    expect((unknownMethod.error as { code: number }).code).toBe(-32601);
  });

  it("CLI returns 1 on unknown command", async () => {
    const code = await runCli(["unknown-cmd"]);
    expect(code).toBe(1);
  });
});
