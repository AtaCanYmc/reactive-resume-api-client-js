import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { buildSync } from "esbuild";

describe("rxresume executable", () => {
  let dir: string;
  let entry: string;

  beforeAll(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "rxresume-bin-"));
    entry = path.join(dir, "cli", "index.js");
    fs.writeFileSync(path.join(dir, "package.json"), '{"type":"module"}');
    buildSync({
      entryPoints: [path.resolve("src/cli/index.ts")],
      outfile: entry,
      bundle: true,
      format: "esm",
      platform: "node",
    });
  });

  afterAll(() => fs.rmSync(dir, { recursive: true, force: true }));

  const help = (script: string) =>
    execFileSync(process.execPath, [script, "--help"], { encoding: "utf8" });

  it("runs when started directly", () => {
    expect(help(entry)).toContain("rxresume <command>");
  });

  // Windows uses .cmd shims instead of symlinks.
  it.skipIf(process.platform === "win32")("runs when started through an npm bin symlink", () => {
    const link = path.join(dir, "rxresume");
    fs.symlinkSync(entry, link);
    expect(help(link)).toContain("rxresume <command>");
  });
});
