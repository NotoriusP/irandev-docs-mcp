import { describe, expect, it } from "vitest";
import { parseDocsFlag } from "../src/cli.js";

describe("parseDocsFlag", () => {
  it("reads --docs <path>", () => {
    expect(parseDocsFlag(["--docs", "./docs"])).toBe("./docs");
  });

  it("reads --docs=<path>", () => {
    expect(parseDocsFlag(["--docs=./docs"])).toBe("./docs");
  });

  it("returns undefined when the flag is absent", () => {
    expect(parseDocsFlag([])).toBeUndefined();
    expect(parseDocsFlag(["--other"])).toBeUndefined();
  });

  it("throws when --docs has no value", () => {
    expect(() => parseDocsFlag(["--docs"])).toThrow(/requires a path/);
  });

  it("throws when --docs is followed by another flag", () => {
    expect(() => parseDocsFlag(["--docs", "--verbose"])).toThrow(/requires a path/);
  });

  it("throws for an empty --docs=", () => {
    expect(() => parseDocsFlag(["--docs="])).toThrow(/requires a path/);
  });
});
