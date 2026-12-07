import { RxResumeClient } from "./client.js";
import type { Resume, ResumeImportData } from "./types/resume.js";
import type { CoverLetter, CoverLetterCreate, CoverLetterUpdate } from "./types/cover-letter.js";
import type { SystemHealth } from "./types/health.js";
import type { DocumentCounts } from "./types/document.js";

/**
 * In-memory mock client for offline testing without hitting a live Reactive Resume server.
 */
export class MockRxResumeClient extends RxResumeClient {
  private _resumes = new Map<string, Resume>();
  private _coverLetters = new Map<string, CoverLetter>();
  private _trashed = new Set<string>();
  private _counter = 1;

  constructor(baseUrl = "http://localhost:3000") {
    super({ baseUrl, apiKey: "mock-api-key" });

    // Override system.getHealth
    this.system.getHealth = async (): Promise<SystemHealth> => ({
      service: "reactive-resume",
      version: "6.1.1-mock",
      status: "ok",
      timestamp: new Date().toISOString(),
      uptime: "1h 0m 0s",
      database: { status: "up", latencyMs: 1.2 },
      storage: { status: "up", latencyMs: 2.5 },
      redis: { status: "up", latencyMs: 0.8 },
    });

    // Override resumes
    this.resumes.list = async () => Array.from(this._resumes.values());
    this.resumes.get = async (id: string) => {
      const r = this._resumes.get(id);
      if (!r) throw new Error(`Resume ${id} not found`);
      return r;
    };
    this.resumes.create = async (input: ResumeImportData) => {
      const id = `mock-resume-${this._counter++}`;
      const now = new Date().toISOString();
      const raw = input as unknown as Record<string, unknown>;
      const name = String(raw.name ?? (input.basics as Record<string, unknown> | undefined)?.name ?? "Untitled Resume");
      const resume: Resume = {
        id,
        name,
        slug: String(raw.slug ?? name.toLowerCase().replace(/\s+/g, "-")),
        locked: false,
        userId: "mock-user",
        data: (input as unknown as Resume["data"]) ?? ({} as Resume["data"]),
        createdAt: now,
        updatedAt: now,
      };
      this._resumes.set(id, resume);
      return resume;
    };
    this.resumes.update = async (id: string, input: Partial<Resume>) => {
      const existing = await this.resumes.get(id);
      const updated = { ...existing, ...input, updatedAt: new Date().toISOString() };
      this._resumes.set(id, updated);
      return updated;
    };
    this.resumes.delete = async (id: string) => {
      this._resumes.delete(id);
    };

    // Override coverLetters
    this.coverLetters.list = async () => Array.from(this._coverLetters.values());
    this.coverLetters.get = async (id: string) => {
      const c = this._coverLetters.get(id);
      if (!c) throw new Error(`CoverLetter ${id} not found`);
      return c;
    };
    this.coverLetters.create = async (input: CoverLetterCreate) => {
      const id = `mock-cl-${this._counter++}`;
      const now = new Date().toISOString();
      const cl: CoverLetter = {
        id,
        name: input.title,
        slug: input.slug ?? input.title.toLowerCase().replace(/\s+/g, "-"),
        content: input.content ?? "",
        tags: input.tags ?? [],
        isLocked: false,
        createdAt: now,
        updatedAt: now,
      };
      this._coverLetters.set(id, cl);
      return cl;
    };
    this.coverLetters.update = async (id: string, input: CoverLetterUpdate) => {
      const existing = await this.coverLetters.get(id);
      const updated = { ...existing, ...input, updatedAt: new Date().toISOString() };
      this._coverLetters.set(id, updated);
      return updated;
    };
    this.coverLetters.delete = async (id: string) => {
      this._coverLetters.delete(id);
    };

    // Override documents
    this.documents.getCounts = async (): Promise<DocumentCounts> => ({
      resumes: this._resumes.size,
      coverLetters: this._coverLetters.size,
      trashed: this._trashed.size,
    });
    this.documents.trash = async (_type, id) => {
      this._trashed.add(id);
    };
    this.documents.restore = async (id) => {
      this._trashed.delete(id);
    };
    this.documents.purge = async (id, type = "resume") => {
      this._trashed.delete(id);
      if (type === "resume") this._resumes.delete(id);
      else this._coverLetters.delete(id);
    };
  }
}
