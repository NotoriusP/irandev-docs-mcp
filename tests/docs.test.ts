import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import {
  firstHeading,
  loadDocs,
  parseFrontmatter,
  splitIntoChunks,
} from "../src/docs.js";
import { SearchIndex } from "../src/search.js";

const docsRoot = fileURLToPath(new URL("./fixtures/docs", import.meta.url));
const tempDirs: string[] = [];

function makeDocs(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), "irandev-docs-"));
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

describe("parseFrontmatter", () => {
  it("reads scalars, inline arrays and dash lists", () => {
    const { data, body } = parseFrontmatter(
      ['---', 'title: "احراز هویت"', "topic: auth", "keywords: [توکن, api key]", "---", "# متن"].join("\n"),
    );
    expect(data.title).toBe("احراز هویت");
    expect(data.topic).toBe("auth");
    expect(data.keywords).toEqual(["توکن", "api key"]);
    expect(body.trim()).toBe("# متن");
  });

  it("reads a dash list that follows an empty key", () => {
    const { data } = parseFrontmatter(["---", "keywords:", "  - اولی", "  - دومی", "---", "بدنه"].join("\n"));
    expect(data.keywords).toEqual(["اولی", "دومی"]);
  });

  it("strips a UTF-8 BOM before reading frontmatter", () => {
    const { data, body } = parseFrontmatter("\uFEFF---\ntitle: تست\ntopic: bom\n---\nمتن");
    expect(data.title).toBe("تست");
    expect(data.topic).toBe("bom");
    expect(body.trim()).toBe("متن");
  });

  it("returns the raw markdown when there is no frontmatter", () => {
    const { data, body } = parseFrontmatter("# بدون فرانت‌متر");
    expect(data).toEqual({});
    expect(body).toBe("# بدون فرانت‌متر");
  });
});

describe("firstHeading", () => {
  it("ignores # lines inside fenced code blocks", () => {
    expect(firstHeading("```bash\n# not a title\necho hi\n```\n# Real title")).toBe(
      "Real title",
    );
  });

  it("returns undefined when there is no heading", () => {
    expect(firstHeading("فقط متن")).toBeUndefined();
  });
});

describe("splitIntoChunks", () => {
  it("splits a topic at every ## heading and keeps the intro", () => {
    const chunks = splitIntoChunks({
      service: "demo",
      topic: "auth",
      title: "احراز هویت",
      keywords: ["توکن"],
      raw: "",
      content: ["# احراز هویت", "مقدمه", "## دریافت کلید", "متن یک", "## خطاها", "متن دو"].join("\n"),
      path: "demo/auth.md",
    });

    expect(chunks).toHaveLength(3);
    expect(chunks[0]?.heading).toBe("احراز هویت");
    expect(chunks[1]?.heading).toBe("دریافت کلید");
    expect(chunks[2]?.content).toBe("متن دو");
    expect(chunks.every((chunk) => chunk.keywords[0] === "توکن")).toBe(true);
  });

  it("does not split on ## inside fenced code blocks", () => {
    const chunks = splitIntoChunks({
      service: "demo",
      topic: "guide",
      title: "راهنما",
      keywords: [],
      raw: "",
      content: [
        "# راهنما",
        "## نصب",
        "```bash",
        "## this is a shell comment",
        "npm install",
        "```",
        "~~~md",
        "## also not a heading",
        "~~~",
        "## استفاده",
        "متن",
      ].join("\n"),
      path: "demo/guide.md",
    });

    expect(chunks.map((chunk) => chunk.heading)).toEqual(["راهنما", "نصب", "استفاده"]);
  });

  it("respects longer fences that contain shorter ones", () => {
    const chunks = splitIntoChunks({
      service: "demo",
      topic: "nested",
      title: "تودرتو",
      keywords: [],
      raw: "",
      content: ["````md", "```bash", "## nope", "```", "````", "## yes", "متن"].join("\n"),
      path: "demo/nested.md",
    });

    expect(chunks.map((chunk) => chunk.heading)).toEqual(["تودرتو", "yes"]);
  });

  it("produces a single chunk when there is no ## heading", () => {
    const chunks = splitIntoChunks({
      service: "demo",
      topic: "intro",
      title: "معرفی",
      keywords: [],
      raw: "",
      content: "فقط یک پاراگراف.",
      path: "demo/intro.md",
    });
    expect(chunks).toHaveLength(1);
    expect(chunks[0]?.content).toBe("فقط یک پاراگراف.");
  });
});

describe("loadDocs", () => {
  it("attaches service metadata to every chunk", () => {
    const catalog = loadDocs(docsRoot);
    expect(catalog.services).toHaveLength(1);
    expect(catalog.chunks.length).toBeGreaterThan(0);

    for (const chunk of catalog.chunks) {
      expect(chunk.serviceName).toBe("Sample Gateway");
      expect(chunk.serviceFaName).toBe("درگاه نمونه");
      expect(chunk.serviceTags).toContain("payment");
    }
  });

  it("rejects duplicate service ids", () => {
    const root = makeDocs({
      "a/meta.json": JSON.stringify({ id: "same", name: "A" }),
      "b/meta.json": JSON.stringify({ id: "same", name: "B" }),
    });
    expect(() => loadDocs(root)).toThrow(/Duplicate service id "same"/);
  });

  it("rejects duplicate topic ids in one service", () => {
    const root = makeDocs({
      "svc/meta.json": JSON.stringify({ id: "svc", name: "Svc" }),
      "svc/a.md": "---\ntopic: auth\n---\n# A",
      "svc/b.md": "---\ntopic: Auth\n---\n# B",
    });
    expect(() => loadDocs(root)).toThrow(/Duplicate topic "Auth"/);
  });

  it.each([
    ["null", "null"],
    ["an array", "[]"],
    ["a string", '"hi"'],
  ])("rejects meta.json containing %s", (_label, json) => {
    const root = makeDocs({ "svc/meta.json": json });
    expect(() => loadDocs(root)).toThrow(/Invalid meta\.json .*expected a JSON object/);
  });
});

describe("shared guides", () => {
  const realRoot = fileURLToPath(new URL("../docs", import.meta.url));
  const catalog = loadDocs(realRoot);
  const guides = catalog.services.find((service) => service.meta.id === "guides");
  const guide = (topic: string): string =>
    guides?.topics.find((item) => item.topic === topic)?.content ?? "";

  it("ships the cross-service guides under one service", () => {
    expect(guides?.meta.category).toBe("guide");
    expect(guides?.topics.map((topic) => topic.topic)).toEqual([
      "currency-units",
      "gateway-migration",
      "idempotency",
      "jalali-dates",
      "verify-vs-settle",
      "webhook-signatures",
    ]);
  });

  it.each([
    ["currency-units", /تومان/],
    ["currency-units", /ریال/],
    ["jalali-dates", /jalaali-js/],
    ["verify-vs-settle", /idempotent/],
    ["idempotency", /unique/],
    ["webhook-signatures", /timingSafeEqual/],
    ["webhook-signatures", /hmac/i],
    ["gateway-migration", /trackId/],
    ["gateway-migration", /paymentCode/],
    ["gateway-migration", /تومان/],
  ])("guide %s covers %s", (topic, pattern) => {
    expect(guide(topic)).toMatch(pattern);
  });

  it("keeps the migration map consistent with the real gateway docs", () => {
    const catalog = loadDocs(realRoot);
    const topicOf = (service: string, topic: string): string =>
      catalog.services
        .find((item) => item.meta.id === service)
        ?.topics.find((item) => item.topic === topic)?.content ?? "";

    // Fields named in the map must exist in the gateway docs.
    for (const [service, field] of [
      ["zarinpal", "authority"],
      ["zibal", "trackId"],
      ["idpay", "order_id"],
      ["vandar", "transId"],
      ["nextpay", "trans_id"],
      ["jibit", "purchaseId"],
      ["payping", "paymentCode"],
    ] as const) {
      const docs = topicOf(service, "payment-request") + topicOf(service, "verify-and-inquiry");
      expect(docs, `${service} mentions ${field}`).toContain(field);
    }

    // Unit claims: payping is toman, zibal is rial.
    expect(topicOf("payping", "payment-request")).toContain("تومان");
    expect(topicOf("zibal", "payment-request")).toContain("ریال");
  });

  it("is searchable alongside the services", () => {
    const index = new SearchIndex(catalog.chunks);
    const hit = index.search("وب‌هوک امضا")[0];
    expect(hit?.service).toBe("guides");
    expect(hit?.topic).toBe("webhook-signatures");
  });
});

describe("real service docs", () => {
  const realRoot = fileURLToPath(new URL("../docs", import.meta.url));

  it("loads all bundled services with their topics", () => {
    const catalog = loadDocs(realRoot);
    expect(catalog.services.map((service) => service.meta.id)).toEqual([
      "arvancloud",
      "avalai",
      "balad",
      "bale",
      "bitpin",
      "cafebazaar",
      "divar",
      "eitaa",
      "farazsms",
      "finnotech",
      "gapgpt",
      "ghasedak",
      "guides",
      "idpay",
      "ippanel",
      "jibit",
      "kavenegar",
      "liara",
      "mapir",
      "melipayamak",
      "myket",
      "neshan",
      "nextpay",
      "nobitex",
      "parspack",
      "payping",
      "ramzinex",
      "rubika",
      "smsir",
      "soroush",
      "telegram",
      "vandar",
      "vira",
      "wallex",
      "zarinpal",
      "zibal",
    ]);

    const topicsOf = (id: string): string[] | undefined =>
      catalog.services.find((service) => service.meta.id === id)?.topics.map((topic) => topic.topic);

    expect(topicsOf("zarinpal")).toEqual([
      "errors",
      "overview",
      "payment-request",
      "sandbox",
      "verify-and-inquiry",
    ]);
    expect(topicsOf("guides")).toEqual([
      "currency-units",
      "gateway-migration",
      "idempotency",
      "jalali-dates",
      "verify-vs-settle",
      "webhook-signatures",
    ]);
    expect(topicsOf("zibal")).toEqual([
      "errors",
      "overview",
      "payment-request",
      "verify-and-inquiry",
    ]);
    expect(topicsOf("kavenegar")).toEqual([
      "auth-and-overview",
      "errors",
      "send-sms",
      "verify-lookup",
    ]);
    expect(topicsOf("arvancloud")).toEqual([
      "cdn-and-dns",
      "errors",
      "object-storage",
      "overview",
    ]);
    expect(topicsOf("liara")).toEqual([
      "ai",
      "apps-and-databases",
      "errors",
      "object-storage",
      "overview",
    ]);
    expect(topicsOf("parspack")).toEqual([
      "cloud-server",
      "errors",
      "object-storage",
      "overview",
      "paas",
    ]);
    expect(topicsOf("gapgpt")).toEqual([
      "chat-completions",
      "errors",
      "models-and-media",
      "overview",
    ]);
    expect(topicsOf("idpay")).toEqual([
      "errors",
      "overview",
      "payment-request",
      "verify-and-inquiry",
    ]);
    expect(topicsOf("payping")).toEqual([
      "errors",
      "overview",
      "payment-request",
      "verify-and-inquiry",
    ]);
    expect(topicsOf("myket")).toEqual([
      "errors",
      "iab-android",
      "overview",
      "publish-release",
      "server-validation",
    ]);
    expect(topicsOf("cafebazaar")).toEqual([
      "comments-and-login",
      "errors",
      "iab-poolakey",
      "overview",
      "pishkhan-api",
      "server-validation",
    ]);
    expect(topicsOf("jibit")).toEqual([
      "cobank",
      "errors",
      "overview",
      "payment-request",
      "verify-and-inquiry",
    ]);
    expect(topicsOf("vandar")).toEqual([
      "errors",
      "overview",
      "payment-request",
      "settlement-and-services",
      "verify-and-inquiry",
    ]);
    expect(topicsOf("vira")).toEqual([
      "chatbot-and-vision",
      "errors",
      "overview",
      "speech",
    ]);
    expect(topicsOf("melipayamak")).toEqual([
      "errors",
      "overview",
      "pattern",
      "send-sms",
    ]);
    expect(topicsOf("finnotech")).toEqual([
      "auth-and-token",
      "errors",
      "inquiry-services",
      "overview",
    ]);
    expect(topicsOf("nobitex")).toEqual([
      "auth-and-keys",
      "errors",
      "market-data",
      "overview",
      "spot-orders",
    ]);
    expect(topicsOf("neshan")).toEqual([
      "errors",
      "geocoding-and-search",
      "overview",
      "routing",
    ]);
    expect(topicsOf("avalai")).toEqual([
      "chat-and-responses",
      "errors",
      "models-and-providers",
      "overview",
    ]);
    expect(topicsOf("smsir")).toEqual([
      "errors",
      "overview",
      "reports-and-inbound",
      "send-sms",
      "verify-and-pattern",
    ]);
    expect(topicsOf("nextpay")).toEqual([
      "errors",
      "overview",
      "payment-request",
      "refund",
      "verify-and-inquiry",
    ]);
    expect(topicsOf("ghasedak")).toEqual([
      "errors",
      "otp-and-pattern",
      "overview",
      "reports-and-inbound",
      "send-sms",
    ]);
    expect(topicsOf("farazsms")).toEqual([
      "errors",
      "otp-and-pattern",
      "overview",
      "reports-and-inbound",
      "send-sms",
    ]);
    expect(topicsOf("ippanel")).toEqual([
      "errors",
      "overview",
      "pattern-and-otp",
      "reports",
      "send-sms",
    ]);
    expect(topicsOf("mapir")).toEqual([
      "distance-matrix",
      "errors",
      "overview",
      "reverse-geocoding",
      "routing",
      "search",
    ]);
    expect(topicsOf("balad")).toEqual([
      "errors",
      "geocoding",
      "overview",
      "reverse-geocoding",
      "search",
    ]);
    expect(topicsOf("wallex")).toEqual([
      "errors",
      "market-data",
      "overview",
      "spot-orders",
      "wallet",
    ]);
    expect(topicsOf("ramzinex")).toEqual([
      "auth-and-keys",
      "errors",
      "market-data",
      "overview",
    ]);
    expect(topicsOf("bitpin")).toEqual([
      "auth-and-tokens",
      "errors",
      "market-data",
      "overview",
    ]);
    expect(topicsOf("bale")).toEqual([
      "errors",
      "overview",
      "send-message",
      "updates-and-webhook",
    ]);
    expect(topicsOf("rubika")).toEqual([
      "errors",
      "files-and-commands",
      "overview",
      "send-message",
      "updates-and-webhook",
    ]);
    expect(topicsOf("telegram")).toEqual([
      "errors",
      "overview",
      "send-message",
      "updates-and-webhook",
    ]);
    expect(topicsOf("soroush")).toEqual([
      "bot-methods",
      "errors",
      "overview",
      "webhook",
    ]);
    expect(topicsOf("eitaa")).toEqual([
      "authorization",
      "errors",
      "overview",
      "webapp-sdk",
    ]);
    expect(topicsOf("divar")).toEqual([
      "api-keys",
      "errors",
      "events",
      "oauth",
      "overview",
    ]);
  });
});
