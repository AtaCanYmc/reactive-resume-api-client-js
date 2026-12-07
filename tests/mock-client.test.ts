import { describe, it, expect } from "vitest";
import { MockRxResumeClient } from "../src/index.js";

describe("MockRxResumeClient", () => {
  it("supports offline CRUD for resumes, cover letters, documents, and health", async () => {
    const client = new MockRxResumeClient();
    const health = await client.health();
    expect(health.status).toBe("ok");

    const resume = await client.resumes.create({ basics: { name: "Software Engineer" } } as any);
    expect(resume.name).toBe("Software Engineer");
    expect(await client.resumes.list()).toHaveLength(1);

    const cl = await client.coverLetters.create({ title: "Google CL", content: "Hello" });
    expect(cl.name).toBe("Google CL");

    const counts = await client.documents.getCounts();
    expect(counts.resumes).toBe(1);
    expect(counts.coverLetters).toBe(1);

    await client.documents.trash("resume", resume.id);
    expect((await client.documents.getCounts()).trashed).toBe(1);

    await client.documents.purge(resume.id, "resume");
    expect(await client.resumes.list()).toHaveLength(0);
  });
});
