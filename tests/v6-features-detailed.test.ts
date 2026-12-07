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

describe("v6.1.1 Detailed Edge Cases", () => {
  it("coverLetters.list supports limit and offset query params and { items } wrapper", async () => {
    const mockFetch = createMockFetch({
      items: [{ id: "cl-2", name: "Wrapped", slug: "wrapped", content: "", tags: [], isLocked: false, createdAt: "", updatedAt: "" }],
    });
    const client = new RxResumeClient({ baseUrl: "https://example.com", apiKey: "k", fetch: mockFetch });
    const list = await client.coverLetters.list({ limit: 10, offset: 5 });
    expect(list).toHaveLength(1);
    expect(mockFetch).toHaveBeenCalledWith(
      "https://example.com/api/openapi/cover-letters?limit=10&offset=5",
      expect.objectContaining({ method: "GET" })
    );
  });

  it("coverLetters.get, create, update, delete, export", async () => {
    const mockFetch = createMockFetch({ id: "cl-1", name: "CL", slug: "cl", content: "hi", tags: [], isLocked: false, createdAt: "", updatedAt: "" });
    const client = new RxResumeClient({ baseUrl: "https://example.com", apiKey: "k", fetch: mockFetch });
    await client.coverLetters.get("cl-1");
    await client.coverLetters.create({ title: "CL", content: "hi" });
    await client.coverLetters.update("cl-1", { content: "updated" });
    await client.coverLetters.delete("cl-1");
    await client.coverLetters.export("cl-1", "markdown");
    expect(mockFetch).toHaveBeenCalledTimes(5);
  });

  it("files.upload supports Blob and ArrayBuffer", async () => {
    const mockFetch = createMockFetch({ url: "https://cdn.example.com/a.png" });
    const client = new RxResumeClient({ baseUrl: "https://example.com", apiKey: "k", fetch: mockFetch });
    await client.files.upload(new Blob(["abc"], { type: "text/plain" }), "a.txt", "text/plain");
    await client.files.upload(new ArrayBuffer(4), "b.bin", "application/octet-stream");
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });

  it("career.getProfile, updateProfile, and listFacts with applicationId", async () => {
    const mockFetch = createMockFetch([]);
    const client = new RxResumeClient({ baseUrl: "https://example.com", apiKey: "k", fetch: mockFetch });
    await client.career.getProfile();
    await client.career.updateProfile({ headline: "Staff Engineer" });
    await client.career.listFacts("app-123");
    expect(mockFetch).toHaveBeenLastCalledWith(
      "https://example.com/api/openapi/career/facts?applicationId=app-123",
      expect.objectContaining({ method: "GET" })
    );
  });
});
