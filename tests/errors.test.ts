import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { loadDocs } from "../src/docs.js";
import { ERROR_URI_TEMPLATE, linesWithCode, lookupErrorCode } from "../src/errors.js";

const docsRoot = fileURLToPath(new URL("./fixtures/docs", import.meta.url));
const catalog = loadDocs(docsRoot);

const realDocsRoot = fileURLToPath(new URL("../docs", import.meta.url));
const realCatalog = loadDocs(realDocsRoot);

describe("linesWithCode", () => {
  it("matches a code as a whole token only", () => {
    const content = ["| `-50` | مبلغ اشتباه |", "| `-500` | چیز دیگر |", "کد -50 در متن"].join("\n");
    const lines = linesWithCode(content, "-50");
    expect(lines).toHaveLength(2);
    expect(lines[0]).toContain("مبلغ اشتباه");
    expect(lines.every((line) => !line.includes("-500"))).toBe(true);
  });

  it("does not match a longer number for a shorter code", () => {
    expect(linesWithCode("1010 و 101", "101")).toEqual(["1010 و 101"]);
    expect(linesWithCode("1010", "101")).toEqual([]);
  });

  it("keeps matching on every line (no regex state leak)", () => {
    const content = ["-50", "-50", "-50"].join("\n");
    expect(linesWithCode(content, "-50")).toHaveLength(3);
  });
});

describe("lookupErrorCode", () => {
  it("rejects inputs that are not error codes", () => {
    const payload = lookupErrorCode(catalog, "auth");
    expect(payload.count).toBe(0);
    expect(payload.message).toContain("is not an error code");
  });

  it("reports no hits with a message for an unknown numeric code", () => {
    const payload = lookupErrorCode(catalog, "999999");
    expect(payload.count).toBe(0);
    expect(payload.hits).toEqual([]);
    expect(payload.message).toContain("No documentation mentions");
  });

  it("finds the code in real docs and keeps the matching line", () => {
    const payload = lookupErrorCode(realCatalog, "-50");
    const zarinpal = payload.hits.find((hit) => hit.service === "zarinpal");

    expect(payload.count).toBeGreaterThan(0);
    expect(zarinpal?.topic).toBe("errors");
    expect(zarinpal?.line).toContain("-50");
    expect(zarinpal?.uri).toBe("irandev://docs/zarinpal/errors");
  });

  it("finds the same code in several services", () => {
    const payload = lookupErrorCode(realCatalog, "401");
    const services = payload.hits.map((hit) => hit.service);
    expect(services.length).toBeGreaterThan(1);
    expect(services).toEqual([...services].sort());
  });

  it("prefers the errors topic over other topics", () => {
    const payload = lookupErrorCode(realCatalog, "412");
    const kavenegar = payload.hits.find((hit) => hit.service === "kavenegar");
    expect(kavenegar?.topic).toBe("errors");
  });

  it("prefers a table row over a prose mention", () => {
    const payload = lookupErrorCode(realCatalog, "-50");
    const zarinpal = payload.hits.find((hit) => hit.service === "zarinpal");
    expect(zarinpal?.line.startsWith("|")).toBe(true);
    expect(zarinpal?.line).toContain("مبلغ");
  });
});

describe("irandev://errors/{code} template", () => {
  it("is exported as a resource template URI", () => {
    expect(ERROR_URI_TEMPLATE).toBe("irandev://errors/{code}");
  });
});
