import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { loadDocs, splitIntoChunks, type DocsCatalog } from "../src/docs.js";
import {
  compareDocs,
  getDoc,
  getDocStructured,
  listServices,
  searchDocs,
  type ToolResult,
} from "../src/handlers.js";
import { SearchIndex } from "../src/search.js";

const docsRoot = fileURLToPath(new URL("./fixtures/docs", import.meta.url));
const catalog = loadDocs(docsRoot);
const index = new SearchIndex(catalog.chunks);

const realDocsRoot = fileURLToPath(new URL("../docs", import.meta.url));
const realCatalog = loadDocs(realDocsRoot);
const realIndex = new SearchIndex(realCatalog.chunks);

function textOf(result: ToolResult): string {
  return result.content.map((item) => item.text).join("\n");
}

interface ServicesPayload {
  count: number;
  services: Array<{
    id: string;
    name: string;
    faName: string;
    category: string;
    version: string;
    lastVerified: string;
    officialUrl: string;
    tags: string[];
    topics: string[];
  }>;
  categories: string[];
  message?: string;
}

interface SearchPayload {
  count: number;
  results: Array<{
    service: string;
    topic: string;
    title: string;
    heading: string;
    score: number;
    snippet: string;
  }>;
  message?: string;
}

describe("list_services", () => {
  it("lists the sample service with metadata and topics", () => {
    const payload = JSON.parse(textOf(listServices(catalog))) as ServicesPayload;
    expect(payload.count).toBe(1);
    expect(payload.categories).toContain("payment");

    const service = payload.services[0];
    expect(service?.id).toBe("sample-gateway");
    expect(service?.faName).toBe("درگاه نمونه");
    expect(service?.version).toBe("1.0.0");
    expect(service?.lastVerified).toBe("2026-12-06");
    expect(service?.officialUrl).toBe("https://example.ir/docs");
    expect(service?.tags).toContain("payment");
    expect(service?.topics).toEqual(["auth", "payment-request"]);
  });

  it("filters by category, case-insensitively", () => {
    const payload = JSON.parse(textOf(listServices(catalog, { category: "PAYMENT" }))) as ServicesPayload;
    expect(payload.count).toBe(1);
  });

  it("returns a helpful message for an unknown category", () => {
    const payload = JSON.parse(textOf(listServices(catalog, { category: "nope" }))) as ServicesPayload;
    expect(payload.count).toBe(0);
    expect(payload.message).toContain("Available categories");
  });
});

describe("search_docs", () => {
  it("finds the auth topic from a query with Arabic yeh", () => {
    const payload = JSON.parse(
      textOf(searchDocs(index, { query: "احراز هويت" })),
    ) as SearchPayload;
    expect(payload.count).toBeGreaterThan(0);
    expect(payload.results[0]?.service).toBe("sample-gateway");
    expect(payload.results[0]?.topic).toBe("auth");
    expect(payload.results[0]?.title).toBe("احراز هویت (Authentication)");
    expect(payload.results[0]?.snippet.length).toBeGreaterThan(0);
  });

  it("respects the service filter and the limit", () => {
    const payload = JSON.parse(
      textOf(searchDocs(index, { query: "درخواست", service: "sample-gateway", limit: 1 })),
    ) as SearchPayload;
    expect(payload.results).toHaveLength(1);
    expect(payload.results[0]?.service).toBe("sample-gateway");
  });

  it("matches the service filter case-insensitively and trims it", () => {
    const payload = JSON.parse(
      textOf(searchDocs(index, { query: "توکن", service: " SAMPLE-GATEWAY " })),
    ) as SearchPayload;
    expect(payload.count).toBeGreaterThan(0);
    expect(payload.results.every((result) => result.service === "sample-gateway")).toBe(true);
  });

  it("restricts results to one topic", () => {
    const payload = JSON.parse(
      textOf(searchDocs(index, { query: "درخواست", topic: " PAYMENT-REQUEST " })),
    ) as { topic: string | null; results: Array<{ topic: string }> };
    expect(payload.topic).toBe("payment-request");
    expect(payload.results.length).toBeGreaterThan(0);
    expect(payload.results.every((result) => result.topic === "payment-request")).toBe(true);
  });

  it("combines the service and topic filters", () => {
    const payload = JSON.parse(
      textOf(
        searchDocs(index, { query: "توکن", service: "sample-gateway", topic: "auth" }),
      ),
    ) as { results: Array<{ service: string; topic: string }> };
    expect(payload.results[0]).toMatchObject({ service: "sample-gateway", topic: "auth" });
  });

  it("reports an unknown topic with the available topics", () => {
    const result = searchDocs(index, { query: "پرداخت", topic: "nope" });
    expect(result.isError).toBe(true);
    expect(textOf(result)).toContain('Topic "nope" was not found');
    expect(textOf(result)).toContain("auth");
  });

  it("names both filters when a scoped search has no matches", () => {
    const payload = JSON.parse(
      textOf(searchDocs(index, { query: "zzzz-quasar", service: "sample-gateway", topic: "auth" })),
    ) as SearchPayload;
    expect(payload.message).toContain('service "sample-gateway"');
    expect(payload.message).toContain('topic "auth"');
  });

  it("reports an unknown service explicitly instead of saying no matches", () => {
    const result = searchDocs(index, { query: "پرداخت", service: "zarin-pal" });
    expect(result.isError).toBe(true);
    expect(textOf(result)).toContain('Service "zarin-pal" was not found');
    expect(textOf(result)).toContain("sample-gateway");
  });

  it("reports no matches without failing", () => {
    const payload = JSON.parse(textOf(searchDocs(index, { query: "zzzz-quasar" }))) as SearchPayload;
    expect(payload.count).toBe(0);
    expect(payload.message).toContain("No matches");
  });

  it("returns an error for an empty query", () => {
    const result = searchDocs(index, { query: "   " });
    expect(result.isError).toBe(true);
    expect(textOf(result)).toContain("query");
  });
});

describe("get_doc", () => {
  it("returns the full markdown of a topic", () => {
    const result = getDoc(catalog, { service: "sample-gateway", topic: "auth" });
    expect(result.isError).toBeUndefined();
    const text = textOf(result);
    expect(text).toContain("topic: auth");
    expect(text).toContain("Authorization: Bearer");
  });

  it("matches service and topic case-insensitively and trims them", () => {
    const result = getDoc(catalog, { service: " SAMPLE-GATEWAY ", topic: " AUTH " });
    expect(result.isError).toBeUndefined();
    expect(textOf(result)).toContain("topic: auth");
  });

  it("prepends freshness metadata to the document", () => {
    const text = textOf(getDoc(catalog, { service: "sample-gateway", topic: "auth" }));
    expect(text).toContain("Version: 1.0.0");
    expect(text).toContain("Last verified: 2026-12-06");
    expect(text).toContain("Official docs: https://example.ir/docs");
  });

  it("lists valid topics when the topic is unknown", () => {
    const result = getDoc(catalog, { service: "sample-gateway", topic: "nope" });
    expect(result.isError).toBe(true);
    expect(textOf(result)).toContain("auth, payment-request");
  });

  it("lists available services when the service is unknown", () => {
    const result = getDoc(catalog, { service: "nope", topic: "auth" });
    expect(result.isError).toBe(true);
    expect(textOf(result)).toContain("sample-gateway");
  });
});

describe("get_doc BOM handling", () => {
  it("strips a leading BOM from the returned markdown", () => {
    const bomCatalog: DocsCatalog = {
      root: "memory",
      services: [
        {
          meta: {
            id: "bom",
            name: "BOM",
            faName: "بام",
            category: "test",
            version: "1.0.0",
            lastVerified: "2026-12-06",
            officialUrl: "",
            tags: [],
          },
          topics: [
            {
              service: "bom",
              topic: "auth",
              title: "Auth",
              keywords: [],
              raw: "\uFEFF---\ntopic: auth\n---\n# A",
              content: "# A",
              path: "bom/auth.md",
            },
          ],
        },
      ],
      chunks: [],
    };

    const text = textOf(getDoc(bomCatalog, { service: "bom", topic: "auth" }));
    expect(text.includes("\uFEFF")).toBe(false);
    expect(text).toContain("topic: auth");
  });
});

describe("compare_docs", () => {
  interface ComparePayload {
    topic: string | null;
    query: string | null;
    count: number;
    entries: Array<{
      service: string;
      topic: string;
      sections: string[];
      endpoints: string[];
      links: string[];
      content?: string;
    }>;
    missing: Array<{ service: string; reason: string; topics?: string[] }>;
  }

  it("compares a shared topic and extracts sections, endpoints and links", () => {
    const result = compareDocs(catalog, index, {
      services: ["sample-gateway"],
      topic: "payment-request",
    });
    const payload = result.structuredContent as unknown as ComparePayload;

    expect(payload.count).toBe(1);
    expect(payload.missing).toEqual([]);
    const entry = payload.entries[0];
    expect(entry?.service).toBe("sample-gateway");
    expect(entry?.topic).toBe("payment-request");
    expect(entry?.sections).toEqual([
      "درخواست پرداخت (Payment Request)",
      "ساخت درخواست",
      "پاسخ درگاه",
      "تأیید تراکنش",
      "خطاهای رایج",
    ]);
    expect(entry?.endpoints).toContain("POST /v1/payments");
    expect(entry?.endpoints).toContain("POST /v1/payments/verify");
    expect(textOf(result)).toContain("## sample-gateway (درگاه نمونه)");
    expect(textOf(result)).toContain("Version: 1.0.0");
  });

  it("picks one topic per service from a query when topic is omitted", () => {
    const result = compareDocs(catalog, index, {
      services: ["sample-gateway"],
      query: "احراز هویت",
    });
    const payload = result.structuredContent as unknown as ComparePayload;
    expect(payload.entries[0]?.topic).toBe("auth");
  });

  it("includes the full markdown only when includeContent is set", () => {
    const without = compareDocs(catalog, index, {
      services: ["sample-gateway"],
      topic: "auth",
    });
    const withContent = compareDocs(catalog, index, {
      services: ["sample-gateway"],
      topic: "auth",
      includeContent: true,
    });

    const plainEntry = (without.structuredContent as unknown as ComparePayload).entries[0];
    const fullEntry = (withContent.structuredContent as unknown as ComparePayload).entries[0];
    expect(plainEntry?.content).toBeUndefined();
    expect(fullEntry?.content).toContain("Authorization: Bearer");
  });

  it("reports unknown services and missing topics instead of failing", () => {
    const result = compareDocs(catalog, index, {
      services: ["nope", "sample-gateway"],
      topic: "sandbox",
    });
    const payload = result.structuredContent as unknown as ComparePayload;

    expect(payload.count).toBe(0);
    expect(payload.missing).toHaveLength(2);
    expect(payload.missing[0]).toMatchObject({ service: "nope", reason: "unknown service" });
    expect(payload.missing[1]?.service).toBe("sample-gateway");
    expect(payload.missing[1]?.topics).toEqual(["auth", "payment-request"]);
    expect(result.isError).toBeUndefined();
  });

  it("requires services and either topic or query", () => {
    expect(compareDocs(catalog, index, { services: [], topic: "auth" }).isError).toBe(true);
    expect(compareDocs(catalog, index, { services: ["sample-gateway"] }).isError).toBe(true);
    expect(
      compareDocs(catalog, index, { services: ["sample-gateway"], topic: "auth" }).isError,
    ).toBeUndefined();
  });

  it("caps a comparison at 8 services", () => {
    const many = Array.from({ length: 9 }, () => "sample-gateway");
    const result = compareDocs(catalog, index, { services: many, topic: "auth" });
    expect(result.isError).toBe(true);
    expect(textOf(result)).toContain("8");
  });

  it("works against real docs: verify across three gateways", () => {
    const result = compareDocs(realCatalog, realIndex, {
      services: ["zarinpal", "zibal", "idpay"],
      topic: "verify-and-inquiry",
    });
    const payload = result.structuredContent as unknown as ComparePayload;

    expect(payload.count).toBe(3);
    expect(payload.missing).toEqual([]);
    expect(payload.entries.map((entry) => entry.service).sort()).toEqual([
      "idpay",
      "zarinpal",
      "zibal",
    ]);
  });
});

describe("freshness", () => {
  it("adds lastVerified and stale to every search result", () => {
    const payload = JSON.parse(
      textOf(searchDocs(realIndex, { query: "verify", service: "zarinpal" })),
    ) as { results: Array<{ lastVerified: string; stale: boolean }>; message?: string };

    expect(payload.results.length).toBeGreaterThan(0);
    for (const result of payload.results) {
      expect(result.lastVerified).toMatch(/^\d{4}-\d{2}-\d{2}/);
      expect(typeof result.stale).toBe("boolean");
    }
  });

  it("marks an old service as stale and warns in the search message", () => {
    const topic = {
      service: "old",
      topic: "errors",
      title: "خطاها",
      keywords: [],
      raw: "---\ntopic: errors\n---\n# خطاها\n## خطای پرداخت\nپرداخت ناموفق بود.",
      content: "# خطاها\n## خطای پرداخت\nپرداخت ناموفق بود.",
      path: "old/errors.md",
    };
    const oldCatalog: DocsCatalog = {
      root: "memory",
      services: [
        {
          meta: {
            id: "old",
            name: "Old",
            faName: "قدیمی",
            category: "test",
            version: "1.0.0",
            lastVerified: "2020-01-01",
            officialUrl: "",
            tags: [],
          },
          topics: [topic],
        },
      ],
      chunks: splitIntoChunks(topic).map((chunk) => ({
        ...chunk,
        serviceLastVerified: "2020-01-01",
      })),
    };
    const docs = new SearchIndex(oldCatalog.chunks);

    const payload = JSON.parse(textOf(searchDocs(docs, { query: "پرداخت" }))) as {
      results: Array<{ stale: boolean }>;
      message?: string;
    };
    expect(payload.results[0]?.stale).toBe(true);
    expect(payload.message).toContain("older than the staleness threshold");
  });

  it("warns in get_doc for stale docs and exposes ageDays", () => {
    const fresh = getDocStructured(realCatalog, { service: "zarinpal", topic: "errors" });
    const now = new Date();
    const ageDays = Math.floor(
      (now.getTime() - new Date("2026-12-06").getTime()) / (24 * 60 * 60 * 1000),
    );
    const structured = fresh.structuredContent as {
      ageDays?: number;
      stale: boolean;
    };

    expect(structured.ageDays).toBeGreaterThanOrEqual(ageDays);
    expect(typeof structured.stale).toBe("boolean");
  });
});

describe("real Iranian service docs", () => {
  it.each([
    ["زرین پال خطای -50", "zarinpal"],
    ["zibal trackId", "zibal"],
    ["kavenegar OTP", "kavenegar"],
    ["verify/lookup", "kavenegar"],
    ["نشان Api-Key", "neshan"],
    ["لیارا Bearer", "liara"],
    ["آروان‌کلود object storage", "arvancloud"],
    ["avalai base_url", "avalai"],
    ["مسیریابی نشان", "neshan"],
    ["مایکت IabHelper", "myket"],
    ["بازار پولکی Payment", "cafebazaar"],
    ["پارس‌پک cserver", "parspack"],
    ["آیدی پی X-API-KEY", "idpay"],
    ["پی پینگ paymentCode", "payping"],
    ["gapgpt api.gapgpt.app", "gapgpt"],
    ["لیارا ai.liara.ir", "liara"],
    ["جیبیت pspSwitchingUrl", "jibit"],
    ["وندار transId", "vandar"],
    ["فینوتک client_credentials", "finnotech"],
    ["نوبیتکس Nobitex-Signature", "nobitex"],
    ["ملی پیامک BodyId", "melipayamak"],
    ["ویرا آوانگار", "vira"],
    ["VERIFY sms.ir api", "smsir"],
    ["yes_money_back nextpay", "nextpay"],
    ["SendOtpWithParams", "ghasedak"],
    ["فراز اس ام اس Api-Key", "farazsms"],
    ["farazsms /ws/v1/sms/pattern", "farazsms"],
    ["edge.ippanel message_outbox_ids", "ippanel"],
    ["fast-reverse plaque", "mapir"],
    ["reverse-geocoding.services.balad.ir", "balad"],
    ["hector web markets", "wallex"],
    ["buys_sells pair_id", "ramzinex"],
    ["bitpin mth orderbook", "bitpin"],
    ["tapi.bale.ai webhook", "bale"],
    ["botapi.rubika.ir inline_keypad", "rubika"],
    ["X-Telegram-Bot-Api-Secret-Token", "telegram"],
    ["api.splus.ir bot token", "soroush"],
    ["Eitaa.WebApp initData", "eitaa"],
    ["x-api-key divar kenar", "divar"],
  ])("ranks %s under %s", (query, service) => {
    const payload = JSON.parse(
      textOf(searchDocs(realIndex, { query })),
    ) as SearchPayload;
    expect(payload.results[0]?.service).toBe(service);
  });

  it("matches Persian/Arabic variants in real docs", () => {
    const payload = JSON.parse(
      textOf(searchDocs(realIndex, { query: "تائید" })),
    ) as SearchPayload;
    expect(payload.count).toBeGreaterThan(0);
  });

  it("finds currency notes for ریال and تومان", () => {
    const payload = JSON.parse(
      textOf(searchDocs(realIndex, { query: "ریال تومان" })),
    ) as SearchPayload;
    expect(payload.count).toBeGreaterThan(0);
  });

  it("finds the ZarinPal sandbox docs", () => {
    const payload = JSON.parse(
      textOf(searchDocs(realIndex, { query: "sandbox" })),
    ) as SearchPayload;
    expect(payload.results.some((result) => result.service === "zarinpal")).toBe(true);
  });

  it("returns real topic content through get_doc", () => {
    const result = getDoc(realCatalog, { service: "zarinpal", topic: "payment-request" });
    expect(textOf(result)).toContain(
      "https://payment.zarinpal.com/pg/v4/payment/request.json",
    );
  });

  it("serves every bundled topic of every service through get_doc", () => {
    for (const service of realCatalog.services) {
      expect(service.topics.length).toBeGreaterThan(0);
      for (const topic of service.topics) {
        const result = getDoc(realCatalog, { service: service.meta.id, topic: topic.topic });
        expect(result.isError, `${service.meta.id}/${topic.topic}`).not.toBe(true);
        expect(textOf(result).length).toBeGreaterThan(200);
      }
    }
  });

  it.each([
    ["خطای -50 زرین پال", "zarinpal"],
    ["error -14", "zarinpal"],
    ["کد خطا 412 کاوه نگار", "kavenegar"],
  ])("ranks the errors topic first for %s", (query, service) => {
    const payload = JSON.parse(
      textOf(searchDocs(realIndex, { query })),
    ) as SearchPayload;
    expect(payload.results[0]?.service).toBe(service);
    expect(payload.results[0]?.topic).toBe("errors");
  });

  it.each(["آروان‌کلود object storage", "آروانکلود object storage"])(
    "keeps ZWNJ queries working: %s",
    (query) => {
      const payload = JSON.parse(
        textOf(searchDocs(realIndex, { query })),
      ) as SearchPayload;
      expect(payload.results[0]?.service).toBe("arvancloud");
    },
  );
});
