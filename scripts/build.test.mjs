import { execFileSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, describe, expect, it } from "vitest";

const script = join(dirname(fileURLToPath(import.meta.url)), "build.mjs");
const outDir = mkdtempSync(join(tmpdir(), "ship-loop-demo-"));
afterAll(() => rmSync(outDir, { recursive: true, force: true }));

/** Local files a built file loads: src/href in HTML, import specifiers in JS. */
function references(file) {
  const text = readFileSync(join(outDir, file), "utf8");
  const pattern = file.endsWith(".html") ? /(?:src|href)="(\.[^"]+)"/g : /from "(\.[^"]+)"/g;
  return [...text.matchAll(pattern)].map((m) => join(dirname(file), m[1]));
}

describe("build", () => {
  it("writes index.html and exactly the files the page loads", { timeout: 60_000 }, () => {
    writeFileSync(join(outDir, "stale.js"), "");
    execFileSync(process.execPath, [script, outDir]);

    // A Set visits entries added during iteration, so this follows imports transitively.
    const loaded = new Set(["index.html"]);
    for (const file of loaded) references(file).forEach((ref) => loaded.add(ref));
    expect(loaded).toContain(join("src", "invoice.js"));

    const written = readdirSync(outDir, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => join(entry.parentPath, entry.name).slice(outDir.length + 1));
    expect(written.sort()).toEqual([...loaded].sort());
  });
});
