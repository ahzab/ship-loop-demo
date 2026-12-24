// Writes the static site: compiled modules plus the HTML and CSS.
// Usage: node scripts/build.mjs [outDir]   (outDir is replaced; default dist/)
import { execFileSync } from "node:child_process";
import { copyFileSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const outDir = resolve(process.argv[2] ?? join(root, "dist"));
const tsc = createRequire(import.meta.url).resolve("typescript/bin/tsc");

rmSync(outDir, { recursive: true, force: true });
execFileSync(process.execPath, [tsc, "-p", join(root, "tsconfig.build.json"), "--outDir", outDir], {
  stdio: "inherit",
});
copyFileSync(join(root, "web/index.html"), join(outDir, "index.html"));
copyFileSync(join(root, "web/style.css"), join(outDir, "web/style.css"));
