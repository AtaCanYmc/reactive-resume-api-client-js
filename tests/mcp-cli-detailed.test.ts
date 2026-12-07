import { describe, it, expect, vi } from "vitest";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { MockRxResumeClient, RxResumeClient, AuthenticationError } from "../src/index.js";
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

describe("CLI & MCP Auth and Edge Cases", () => {
  it("auto-loads .env from working directory in CLI", async () => {
    const origCwd = process.cwd();
    const origUrl = process.env.RXRESUME_URL;
    const origKey = process.env.RXRESUME_API_KEY;
    const origToken = process.env.RXRESUME_TOKEN;
    const origFetch = globalThis.fetch;
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "rxresume-env-"));

    try {
      fs.writeFileSync(
        path.join(tmpDir, ".env"),
        "RXRESUME_URL=https://env.example.com\nRXRESUME_API_KEY=env-secret-key\n"
      );
      delete process.env.RXRESUME_URL;
      delete process.env.RXRESUME_API_KEY;
      delete process.env.RXRESUME_TOKEN;
      process.chdir(tmpDir);

      const mockFetch = vi.fn(async () =>
        new Response(JSON.stringify({ status: "ok" }), {
          status: 200,
          headers: { "content-type": "application/json" },
        })
      );
      globalThis.fetch = mockFetch as unknown as typeof fetch;

      const code = await runCli(["health"]);
      expect(code).toBe(0);
      expect(mockFetch).toHaveBeenCalledTimes(1);
      const [url, init] = mockFetch.mock.calls[0] as unknown as [string, RequestInit];
      expect(url).toBe("https://env.example.com/api/health");
      expect((init.headers as Record<string, string>)["x-api-key"]).toBe("env-secret-key");
    } finally {
      process.chdir(origCwd);
      globalThis.fetch = origFetch;
      if (origUrl !== undefined) process.env.RXRESUME_URL = origUrl;
      else delete process.env.RXRESUME_URL;
      if (origKey !== undefined) process.env.RXRESUME_API_KEY = origKey;
      else delete process.env.RXRESUME_API_KEY;
      if (origToken !== undefined) process.env.RXRESUME_TOKEN = origToken;
      else delete process.env.RXRESUME_TOKEN;
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("CLI flags override environment variables", async () => {
    const origUrl = process.env.RXRESUME_URL;
    const origKey = process.env.RXRESUME_API_KEY;
    const origFetch = globalThis.fetch;

    try {
      process.env.RXRESUME_URL = "https://env.example.com";
      process.env.RXRESUME_API_KEY = "env-key";

      const mockFetch = vi.fn(async () =>
        new Response(JSON.stringify({ status: "ok" }), {
          status: 200,
          headers: { "content-type": "application/json" },
        })
      );
      globalThis.fetch = mockFetch as unknown as typeof fetch;

      const code = await runCli(["health", "-u", "https://flag.example.com", "-k", "flag-key"]);
      expect(code).toBe(0);
      const [url, init] = mockFetch.mock.calls[0] as unknown as [string, RequestInit];
      expect(url).toBe("https://flag.example.com/api/health");
      expect((init.headers as Record<string, string>)["x-api-key"]).toBe("flag-key");
    } finally {
      globalThis.fetch = origFetch;
      if (origUrl !== undefined) process.env.RXRESUME_URL = origUrl;
      else delete process.env.RXRESUME_URL;
      if (origKey !== undefined) process.env.RXRESUME_API_KEY = origKey;
      else delete process.env.RXRESUME_API_KEY;
    }
  });

  it("CLI propagates AuthenticationError on 401", async () => {
    const origFetch = globalThis.fetch;
    try {
      globalThis.fetch = vi.fn(async () =>
        new Response(JSON.stringify({ message: "Sign-in required." }), {
          status: 401,
          headers: { "content-type": "application/json" },
        })
      ) as unknown as typeof fetch;

      await expect(runCli(["resumes", "list", "-u", "https://rxresu.me"])).rejects.toThrow(
        AuthenticationError
      );
    } finally {
      globalThis.fetch = origFetch;
    }
  });

  it("MCP returns isError: true on 401", async () => {
    const client = new RxResumeClient({
      baseUrl: "https://rxresu.me",
      fetch: vi.fn(async () =>
        new Response(JSON.stringify({ message: "Sign-in required." }), {
          status: 401,
          headers: { "content-type": "application/json" },
        })
      ) as unknown as typeof fetch,
    });

    const res = await handleMcpRequest(client, {
      id: 9,
      method: "tools/call",
      params: { name: "list_resumes", arguments: {} },
    });
    const result = res.result as { isError?: boolean; content: Array<{ text: string }> };
    expect(result.isError).toBe(true);
    expect(result.content[0].text).toContain("Authentication failed");
  });

  it("CLI returns 1 when required positional arguments are missing", async () => {
    expect(await runCli(["resumes", "get"])).toBe(1);
    expect(await runCli(["cover-letters", "create"])).toBe(1);
  });

  it("CLI setup wizard writes .env and verifies health", async () => {
    const origCwd = process.cwd();
    const origFetch = globalThis.fetch;
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "rxresume-setup-"));

    try {
      process.chdir(tmpDir);
      globalThis.fetch = vi.fn(async () =>
        new Response(JSON.stringify({ service: "reactive-resume", version: "6.1.1", status: "ok" }), {
          status: 200,
          headers: { "content-type": "application/json" },
        })
      ) as unknown as typeof fetch;

      const code = await runCli(["setup", "-u", "https://setup.example.com", "-k", "setup-secret"]);
      expect(code).toBe(0);
      const envContent = fs.readFileSync(path.join(tmpDir, ".env"), "utf8");
      expect(envContent).toContain("RXRESUME_URL=https://setup.example.com");
      expect(envContent).toContain("RXRESUME_API_KEY=setup-secret");
    } finally {
      process.chdir(origCwd);
      globalThis.fetch = origFetch;
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("MCP setup_status reports configuration without leaking credentials", async () => {
    const client = new RxResumeClient({
      baseUrl: "https://rxresu.me",
      apiKey: "super-secret-key",
      fetch: vi.fn(async () =>
        new Response(JSON.stringify({ service: "reactive-resume", status: "ok" }), {
          status: 200,
          headers: { "content-type": "application/json" },
        })
      ) as unknown as typeof fetch,
    });

    const res = await handleMcpRequest(client, {
      id: 10,
      method: "tools/call",
      params: { name: "setup_status", arguments: {} },
    });
    const text = (res.result as { content: Array<{ text: string }> }).content[0].text;
    const parsed = JSON.parse(text);
    expect(parsed.configured).toBe(true);
    expect(parsed.authType).toBe("api-key");
    expect(parsed.reachable).toBe(true);
    expect(text).not.toContain("super-secret-key");
  });
});
