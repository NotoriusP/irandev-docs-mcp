import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { loadDocs, splitIntoChunks } from "../src/docs.js";
import {
  DEFAULT_TOPICS,
  localDate,
  metaJson,
  newServiceOptions,
  parseFlags,
  scaffoldFiles,
  topicMarkdown,
} from "../src/scaffold.js";
import { SearchIndex } from "../src/search.js";

const tempDirs: string[] = [];

function tempDir(): string {
  const dir = mkdtempSync(join(tmpdir(), "new-service-"));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) rmSync(dir, { recursive: true, force: true });
  }
});

describe("parseFlags", () => {
  it("reads --key value, --key=value and the positional argument", () => {
    expect(parseFlags(["acme", "--name", "Acme", "--category=payment"])).toEqual({
      _: "acme",
      name: "Acme",
      category: "payment",
    });
  });

  it("keeps a flag without value as an empty string", () => {
    expect(parseFlags(["--flag", "--other", "x"])).toEqual({ flag: "", other: "x" });
  });
});

describe("newServiceOptions", () => {
  it("fills defaults from the id", () => {
    const options = newServiceOptions(["acme"], "2026-12-22");
    expect(options).toMatchObject({
      id: "acme",
      name: "acme",
      faName: "acme",
      category: "uncategorized",
      version: "1.0.0",
      lastVerified: "2026-12-22",
      topics: DEFAULT_TOPICS,
      officialUrl: "",
    });
  });

  it("reads every flag and dedupes topics", () => {
    const options = newServiceOptions(
      [
        "acme",
        "--name",
        "Acme Pay",
        "--fa-name",
        "آکمه",
        "--category",
        "payment",
        "--url",
        "https://docs.acme.ir",
        "--topics",
        "overview, errors,overview",
        "--tags",
        "payment, درگاه",
      ],
      "2026-12-22",
    );
    expect(options).toMatchObject({
      name: "Acme Pay",
      faName: "آکمه",
      category: "payment",
      officialUrl: "https://docs.acme.ir",
      topics: ["overview", "errors"],
      tags: ["payment", "درگاه"],
    });
  });

  it("rejects a missing or malformed id", () => {
    expect(() => newServiceOptions([])).toThrow(/Missing service id/);
    expect(() => newServiceOptions(["Acme Pay"])).toThrow(/Invalid service id/);
    expect(() => newServiceOptions(["acme", "--topics", "overview,Bad Topic"])).toThrow(
      /Invalid topic id/,
    );
  });
});

describe("localDate", () => {
  it("uses the local calendar date, not UTC", () => {
    // 00:30 local time on 22 Dec is still 21 Dec in UTC for +03:30.
    const now = new Date(2026, 11, 22, 0, 30);
    expect(localDate(now)).toBe("2026-12-22");
  });

  it("pads month and day", () => {
    expect(localDate(new Date(2026, 0, 5))).toBe("2026-01-05");
  });
});

describe("scaffoldFiles", () => {
  it("creates meta.json and one file per topic", () => {
    const files = scaffoldFiles(newServiceOptions(["acme", "--topics", "overview,errors"]));
    expect(files.map((file) => file.path)).toEqual([
      "acme/meta.json",
      "acme/overview.md",
      "acme/errors.md",
    ]);
    expect(JSON.parse(files[0]?.content ?? "{}")).toMatchObject({ id: "acme" });
  });

  it("writes frontmatter that the docs loader accepts", () => {
    const files = scaffoldFiles(
      newServiceOptions(["acme", "--name", "Acme", "--url", "https://docs.acme.ir"]),
    );
    const root = tempDir();
    mkdirSync(join(root, "acme"));
    for (const file of files) {
      writeFileSync(join(root, file.path), file.content, "utf8");
    }

    const catalog = loadDocs(root);
    const service = catalog.services[0];
    expect(service?.meta.id).toBe("acme");
    expect(service?.topics.map((topic) => topic.topic)).toEqual(["errors", "overview"]);
    for (const topic of service?.topics ?? []) {
      expect(topic.content).toContain("## بخش اصلی");
      expect(chunksFor(topic.content).length).toBeGreaterThan(0);
    }
  });

  it("title is readable for non-overview topics", () => {
    const options = newServiceOptions(["acme", "--name", "Acme"]);
    expect(topicMarkdown(options, "overview")).toContain("title: Acme (Overview)");
    expect(topicMarkdown(options, "payment-request")).toContain(
      "title: Payment Request (Acme)",
    );
  });

  it("includes the official URL as a source when given", () => {
    const options = newServiceOptions(["acme", "--url", "https://docs.acme.ir"]);
    expect(topicMarkdown(options, "overview")).toContain("- <https://docs.acme.ir>");
    expect(metaJson(options)).toContain('"officialUrl": "https://docs.acme.ir"');
  });
});

/** Chunk helper so the test exercises the real splitter. */
function chunksFor(content: string): ReturnType<typeof splitIntoChunks> {
  return splitIntoChunks({
    service: "acme",
    topic: "t",
    title: "T",
    keywords: [],
    raw: content,
    content,
    path: "acme/t.md",
  });
}

describe("indexing a scaffolded service", () => {
  it("is searchable once loaded", () => {
    const files = scaffoldFiles(newServiceOptions(["acme", "--name", "Acme"]));
    const root = tempDir();
    mkdirSync(join(root, "acme"));
    for (const file of files) writeFileSync(join(root, file.path), file.content, "utf8");

    const index = new SearchIndex(loadDocs(root).chunks);
    expect(index.search("acme")[0]?.service).toBe("acme");
  });
});
