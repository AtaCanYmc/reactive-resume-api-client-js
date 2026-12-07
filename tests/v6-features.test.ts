import { describe, it, expect, vi } from "vitest";
import { RxResumeClient } from "../src/index.js";

function createMockFetch(responseBody: unknown, status = 200) {
  return vi.fn(async () =>
    new Response(status === 204 ? null : JSON.stringify(responseBody), {
      status,
      headers: { "Content-Type": "application/json" },
    })
  ) as unknown as typeof fetch;
}

describe("v6.1.1 API Modules", () => {
  it("system.getHealth / client.health() calls /api/health", async () => {
    const mockFetch = createMockFetch({
      service: "reactive-resume",
      version: "6.1.1",
      status: "ok",
      timestamp: "2026-01-01T00:00:00Z",
      uptime: "10s",
      database: { status: "up", latencyMs: 1 },
      storage: { status: "up", latencyMs: 2 },
    });
    const client = new RxResumeClient({ baseUrl: "https://example.com", fetch: mockFetch });
    const health = await client.health();
    expect(health.version).toBe("6.1.1");
    expect(mockFetch).toHaveBeenCalledWith(
      "https://example.com/api/health",
      expect.objectContaining({ method: "GET" })
    );
  });

  it("coverLetters CRUD works", async () => {
    const mockFetch = createMockFetch([{ id: "cl-1", name: "My CL", slug: "my-cl", content: "", tags: [], isLocked: false, createdAt: "", updatedAt: "" }]);
    const client = new RxResumeClient({ baseUrl: "https://example.com", apiKey: "k", fetch: mockFetch });
    const list = await client.coverLetters.list();
    expect(list).toHaveLength(1);
    expect(list[0].id).toBe("cl-1");
  });

  it("documents counts, trash, restore, purge work", async () => {
    const mockFetch = createMockFetch({ resumes: 2, coverLetters: 1, trashed: 0 });
    const client = new RxResumeClient({ baseUrl: "https://example.com", apiKey: "k", fetch: mockFetch });
    const counts = await client.documents.getCounts();
    expect(counts.resumes).toBe(2);

    await client.documents.trash("resume", "r-1");
    await client.documents.restore("r-1", "resume");
    await client.documents.purge("r-1", "resume");
    expect(mockFetch).toHaveBeenCalledTimes(4);
  });

  it("customDomain get, set, verify, delete work", async () => {
    const mockFetch = createMockFetch({ domain: "cv.example.com", verified: true });
    const client = new RxResumeClient({ baseUrl: "https://example.com", apiKey: "k", fetch: mockFetch });
    const domain = await client.customDomain.get();
    expect(domain.domain).toBe("cv.example.com");
    await client.customDomain.set("cv.example.com");
    await client.customDomain.verify();
    await client.customDomain.delete();
    expect(mockFetch).toHaveBeenCalledTimes(4);
  });

  it("files upload and delete work", async () => {
    const mockFetch = createMockFetch({ url: "https://cdn.example.com/pic.png" });
    const client = new RxResumeClient({ baseUrl: "https://example.com", apiKey: "k", fetch: mockFetch });
    const uploaded = await client.files.upload(new Uint8Array([1, 2, 3]), "pic.png");
    expect(uploaded.url).toContain("pic.png");
    await client.files.delete("pic.png");
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });

  it("career profile and facts work", async () => {
    const mockFetch = createMockFetch([]);
    const client = new RxResumeClient({ baseUrl: "https://example.com", apiKey: "k", fetch: mockFetch });
    const facts = await client.career.listFacts();
    expect(facts).toEqual([]);
    await client.career.createFact({ content: "Led 5 engineers" });
    await client.career.deleteFact("f-1");
    expect(mockFetch).toHaveBeenCalledTimes(3);
  });
});
