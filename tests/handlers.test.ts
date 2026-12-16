import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { loadDocs, type DocsCatalog } from "../src/docs.js";
import { getDoc, listServices, searchDocs, type ToolResult } from "../src/handlers.js";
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
    ["edge.ippanel message_outbox_ids", "ippanel"],
    ["fast-reverse plaque", "mapir"],
    ["reverse-geocoding.services.balad.ir", "balad"],
    ["hector web markets", "wallex"],
    ["buys_sells pair_id", "ramzinex"],
    ["bitpin mth orderbook", "bitpin"],
    ["tapi.bale.ai webhook", "bale"],
    ["botapi.rubika.ir inline_keypad", "rubika"],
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
