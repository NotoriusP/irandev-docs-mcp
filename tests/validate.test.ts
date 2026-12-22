import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import { loadDocs } from "../src/docs.js";
import { validateCatalog } from "../src/validate.js";

const realRoot = fileURLToPath(new URL("../docs", import.meta.url));
const fixtureRoot = fileURLToPath(new URL("./fixtures/docs", import.meta.url));
const tempDirs: string[] = [];

function makeDocs(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), "validate-docs-"));
  tempDirs.push(root);
  for (const [relative, content] of Object.entries(files)) {
    const full = join(root, relative);
    mkdirSync(dirname(full), { recursive: true });
    writeFileSync(full, content, "utf8");
  }
  return root;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const directory = tempDirs.pop();
    if (directory) rmSync(directory, { recursive: true, force: true });
  }
});

const goodMeta = { id: "svc", name: "Svc", category: "test", version: "1", lastVerified: "2026-12-22" };
const goodTopic = "---\ntitle: T\ntopic: overview\nkeywords: [svc]\n---\n# T\nمتن";

describe("validateCatalog", () => {
  it("accepts the bundled docs", () => {
    expect(validateCatalog(loadDocs(realRoot))).toEqual([]);
  });

  it("accepts the test fixture", () => {
    expect(validateCatalog(loadDocs(fixtureRoot))).toEqual([]);
  });

  it("accepts a minimal valid service", () => {
    const root = makeDocs({
      "svc/meta.json": JSON.stringify(goodMeta),
      "svc/overview.md": goodTopic,
    });
    expect(validateCatalog(loadDocs(root))).toEqual([]);
  });

  it.each([
    ["a bad lastVerified", { ...goodMeta, lastVerified: "unknown" }, /not a valid YYYY-MM-DD/],
    ["a non-http officialUrl", { ...goodMeta, officialUrl: "example.ir" }, /must start with http/],
    ["an uppercase id", { ...goodMeta, id: "Svc" }, /must be lowercase/],
    ["an unknown field", { ...goodMeta, coolUrl: "x" }, /unknown field "coolUrl"/],
    ["a dangling appliesTo", { ...goodMeta, appliesTo: ["ghost"] }, /unknown service "ghost"/],
    ["a missing required field", { id: "svc", name: "Svc" }, /missing required field/],
  ])("reports %s", (_label, meta, pattern) => {
    const root = makeDocs({
      "svc/meta.json": JSON.stringify(meta),
      "svc/overview.md": goodTopic,
    });
    const problems = validateCatalog(loadDocs(root));
    expect(problems.length).toBeGreaterThan(0);
    expect(problems.map((problem) => problem.message).join("\n")).toMatch(pattern);
    expect(problems[0]?.location).toMatch(/^(svc|Svc)\/meta\.json$/);
  });

  it.each([
    ["no title", "---\ntopic: overview\nkeywords: [a]\n---\n# T", /missing `title`/],
    ["no topic", "---\ntitle: T\nkeywords: [a]\n---\n# T", /missing `topic`/],
    ["no keywords", "---\ntitle: T\ntopic: overview\n---\n# T", /missing `keywords`/],
    ["a mismatched topic", "---\ntitle: T\ntopic: other\nkeywords: [a]\n---\n# T", /does not match the file name/],
    ["an empty body", "---\ntitle: T\ntopic: overview\nkeywords: [a]\n---\n", /body is empty/],
  ])("reports %s", (_label, topic, pattern) => {
    const root = makeDocs({
      "svc/meta.json": JSON.stringify(goodMeta),
      "svc/overview.md": topic,
    });
    const problems = validateCatalog(loadDocs(root));
    expect(problems.map((problem) => problem.message).join("\n")).toMatch(pattern);
    expect(problems.some((problem) => problem.location === "svc/overview.md")).toBe(true);
  });

  it("reports a service without topics", () => {
    const root = makeDocs({ "svc/meta.json": JSON.stringify(goodMeta) });
    expect(validateCatalog(loadDocs(root))[0]?.message).toMatch(/no markdown topics/);
  });

  it("collects every problem instead of stopping at the first", () => {
    const root = makeDocs({
      "svc/meta.json": JSON.stringify({ ...goodMeta, lastVerified: "x", appliesTo: ["ghost"] }),
      "svc/overview.md": "---\ntopic: overview\n---\n# T",
    });
    expect(validateCatalog(loadDocs(root)).length).toBeGreaterThanOrEqual(4);
  });
});
