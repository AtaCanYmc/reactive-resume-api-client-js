import { describe, it, expect } from "vitest";
import * as fs from "node:fs";
import * as path from "node:path";

function collectBruFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== "environments") {
        results.push(...collectBruFiles(full));
      }
    } else if (entry.name.endsWith(".bru") && entry.name !== "collection.bru") {
      results.push(full);
    }
  }
  return results;
}

describe("Bruno API Collection", () => {
  const brunoDir = path.resolve(process.cwd(), "bruno");

  it("has a valid bruno.json manifest", () => {
    const manifestPath = path.join(brunoDir, "bruno.json");
    expect(fs.existsSync(manifestPath)).toBe(true);
    const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));
    expect(manifest.name).toBeTruthy();
    expect(manifest.type).toBe("collection");
  });

  it("contains valid .bru endpoint files with meta and url", () => {
    const bruFiles = collectBruFiles(brunoDir);
    expect(bruFiles.length).toBeGreaterThan(10);

    for (const file of bruFiles) {
      const content = fs.readFileSync(file, "utf-8");
      expect(content).toContain("meta {");
      expect(content).toContain("url:");
    }
  });
});
