import { describe, expect, it } from "vitest";
import { SearchIndex, createSnippet, tokenize, type SearchChunk } from "../src/search.js";

const sampleService = {
  serviceName: "Sample Gateway",
  serviceFaName: "درگاه نمونه",
  serviceTags: ["payment", "auth", "sandbox"],
};

const chunks: SearchChunk[] = [
  {
    service: "sample-gateway",
    ...sampleService,
    topic: "auth",
    title: "احراز هویت",
    heading: "ارسال کلید",
    content: "برای احراز هویت، هدر Authorization را ارسال کنید و توکن API را از پنل بگیرید.",
    keywords: ["توکن", "api key"],
    path: "sample-gateway/auth.md",
  },
  {
    service: "sample-gateway",
    ...sampleService,
    topic: "payment-request",
    title: "درخواست پرداخت",
    heading: "ساخت درخواست",
    content: "برای ساخت درخواست پرداخت، مبلغ ۱۰۰۰ تومان را در بدنه ارسال کنید.",
    keywords: ["پرداخت", "payment"],
    path: "sample-gateway/payment-request.md",
  },
  {
    service: "other-service",
    serviceName: "Other Service",
    serviceFaName: "سرویس دیگر",
    serviceTags: ["sms"],
    topic: "sms",
    heading: "ارسال پیامک",
    title: "پیامک",
    content: "برای ارسال پیامک، شماره گیرنده و متن پیام را بفرستید.",
    keywords: ["sms"],
    path: "other-service/sms.md",
  },
];

const index = new SearchIndex(chunks);

describe("SearchIndex", () => {
  it("reports its size and service ids", () => {
    expect(index.size).toBe(3);
    expect(index.serviceIds).toEqual(["other-service", "sample-gateway"]);
  });

  it("matches a query written with Arabic yeh against Persian yeh docs", () => {
    const results = index.search("احراز هويت");
    expect(results.length).toBeGreaterThan(0);
    expect(results[0]?.topic).toBe("auth");
  });

  it("matches a query written with Arabic kaf against Persian kaf docs", () => {
    const results = index.search("كلید");
    expect(results[0]?.topic).toBe("auth");
  });

  it("matches Persian digits in docs with ASCII digits in the query", () => {
    const results = index.search("1000");
    expect(results[0]?.topic).toBe("payment-request");
  });

  it("uses frontmatter keywords as searchable text", () => {
    const results = index.search("api key");
    expect(results[0]?.topic).toBe("auth");
  });

  it("indexes service metadata for cross-service queries", () => {
    expect(index.search("درگاه نمونه")[0]?.service).toBe("sample-gateway");
    expect(index.search("Sample Gateway")[0]?.service).toBe("sample-gateway");
    expect(index.search("sandbox")[0]?.service).toBe("sample-gateway");
    expect(index.search("سرویس دیگر")[0]?.service).toBe("other-service");
  });

  it("ranks the most relevant chunk first", () => {
    const results = index.search("پرداخت");
    expect(results[0]?.topic).toBe("payment-request");
  });

  it("filters by service", () => {
    expect(index.search("پرداخت", { service: "other-service" })).toEqual([]);
    const results = index.search("ارسال", { service: "other-service" });
    expect(results.every((result) => result.service === "other-service")).toBe(true);
  });

  it("filters by topic and exposes the topic ids", () => {
    expect(index.topicIds).toEqual(["auth", "payment-request", "sms"]);
    const results = index.search("درخواست", { topic: "payment-request" });
    expect(results.length).toBeGreaterThan(0);
    expect(results.every((result) => result.topic === "payment-request")).toBe(true);

    const authOnly = index.search("توکن", { service: "sample-gateway", topic: "auth" });
    expect(authOnly[0]?.topic).toBe("auth");

    expect(index.search("پرداخت", { topic: "auth" })).toEqual([]);
  });

  it("respects the limit", () => {
    expect(index.search("ارسال", { limit: 1 })).toHaveLength(1);
  });

  it("falls back to the default limit when limit is NaN", () => {
    expect(index.search("ارسال", { limit: Number.NaN }).length).toBeGreaterThan(0);
  });

  it("caps the limit at 20", () => {
    const bulk = new SearchIndex(
      Array.from({ length: 25 }, (_, position) => ({
        service: "bulk",
        topic: `topic-${position}`,
        title: "انبوه",
        heading: `بخش ${position}`,
        content: "ارسال پیام تست",
        keywords: [],
        path: `bulk/${position}.md`,
      })),
    );
    expect(bulk.search("ارسال", { limit: 100 })).toHaveLength(20);
    expect(bulk.search("ارسال", { limit: Number.POSITIVE_INFINITY })).toHaveLength(20);
  });

  it("centers long snippets on the first match", () => {
    const content = `${"متن ".repeat(60)}نیدل ${"پایان ".repeat(40)}`;
    const snippetIndex = new SearchIndex([
      {
        service: "s",
        topic: "t",
        title: "تیتر",
        heading: "بخش",
        content,
        keywords: [],
        path: "s/t.md",
      },
    ]);

    const [result] = snippetIndex.search("نیدل");
    expect(result?.snippet).toContain("نیدل");
  });

  it("returns an empty list for an empty query", () => {
    expect(index.search("   ")).toEqual([]);
  });

  it("returns an empty list when nothing matches", () => {
    expect(index.search("zzzz-quasar")).toEqual([]);
  });

  it("does not double the score for a ZWNJ spelling", () => {
    const base = {
      service: "s",
      topic: "t",
      title: "عنوان",
      heading: "بخش",
      keywords: [],
      path: "s/t.md",
    };
    const spaced = new SearchIndex([{ ...base, content: "آروان کلود" }]);
    const joined = new SearchIndex([{ ...base, content: "آروان‌کلود" }]);

    const spacedScore = spaced.search("آروان")[0]?.score ?? 0;
    const joinedScore = joined.search("آروان")[0]?.score ?? 0;
    expect(joinedScore).toBeCloseTo(spacedScore, 10);
    expect(joined.search("آروانکلود")[0]?.score).toBeGreaterThan(0);
  });
});

describe("createSnippet", () => {
  it("strips angle brackets from markdown autolinks", () => {
    const content = `${"متن ".repeat(50)} <https://example.com/very/long/path> ${"ادامه ".repeat(20)}`;
    const snippet = createSnippet(content, ["example"]);
    expect(snippet).not.toContain("<");
    expect(snippet).toContain("https://example.com");
  });

  it("does not shift the window when normalization changes the length", () => {
    const prefix = "کِتابِ ".repeat(100);
    const content = `${prefix}می‌خواهم`;
    const snippet = createSnippet(content, tokenize("می‌خواهم"));
    expect(snippet).toContain("می‌خواهم");
  });
});
