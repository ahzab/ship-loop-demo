import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const workflow = readFileSync(new URL("../.github/workflows/ci.yml", import.meta.url), "utf8");

const captures = (pattern: RegExp) => [...workflow.matchAll(pattern)].map((match) => match[1]);

describe("ci workflow", () => {
  it("pins every action to a commit with a version comment", () => {
    expect(captures(/^\s*(?:- )?uses: (.+)$/gm)).toEqual([
      "actions/checkout@11d5960a326750d5838078e36cf38b85af677262 # v4",
      "actions/setup-node@49933ea5288caeca8642d1e84afbd3f7d6820020 # v4",
    ]);
  });

  it("limits the token to reading contents at the top level", () => {
    expect(workflow).toMatch(/^permissions:\n  contents: read\n(?! )/m);
    expect(captures(/^\s*(permissions):/gm)).toHaveLength(1);
  });

  it("keeps the test job and its commands", () => {
    const jobs = workflow.slice(workflow.indexOf("\njobs:\n"));
    expect([...jobs.matchAll(/^  ([\w-]+):/gm)].map((match) => match[1])).toEqual(["test"]);
    expect(captures(/^\s*(?:- )?run: (.+)$/gm)).toEqual(["npm ci", "npm run typecheck", "npm test"]);
  });
});
