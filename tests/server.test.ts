import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { loadDocs } from "../src/docs.js";
import { CATALOG_URI, DOC_URI_TEMPLATE } from "../src/resources.js";
import { createServer, SERVER_NAME } from "../src/server.js";

const docsRoot = fileURLToPath(new URL("./fixtures/docs", import.meta.url));

/** Resource contents are a union of text and blob; we only ever return text. */
function textOf(content: { text?: string } | { blob?: string } | undefined): string {
  return content && "text" in content ? (content.text ?? "") : "";
}

let client: Client;
let close: () => Promise<void>;

beforeEach(async () => {
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  const server = createServer(loadDocs(docsRoot));
  await server.connect(serverTransport);

  client = new Client({ name: "test-client", version: "1.0.0" });
  await client.connect(clientTransport);

  close = async () => {
    await client.close();
    await server.close();
  };
});

afterEach(async () => {
  await close();
});

describe("server instructions and tool metadata", () => {
  it("sends instructions that name the main workflow", () => {
    const instructions = client.getInstructions() ?? "";
    expect(instructions).toContain("list_services");
    expect(instructions).toContain("search_docs");
    expect(instructions).toContain("get_doc");
    expect(instructions).toContain("irandev://docs/{service}/{topic}");
  });

  it("lists exactly four read-only tools with output schemas", async () => {
    const { tools } = await client.listTools();
    expect(tools.map((tool) => tool.name)).toEqual([
      "list_services",
      "search_docs",
      "get_doc",
      "compare_docs",
    ]);

    for (const tool of tools) {
      expect(tool.outputSchema, tool.name).toBeDefined();
      expect(tool.annotations?.readOnlyHint, tool.name).toBe(true);
      expect(tool.annotations?.destructiveHint, tool.name).toBe(false);
      expect(tool.annotations?.idempotentHint, tool.name).toBe(true);
      expect(tool.annotations?.openWorldHint, tool.name).toBe(false);
    }
  });
});

describe("structured tool output", () => {
  it("returns list_services as both text and structured content", async () => {
    const result = await client.callTool({ name: "list_services", arguments: {} });
    const structured = result.structuredContent as {
      count: number;
      services: Array<{ id: string; topics: string[] }>;
    };

    expect(structured.count).toBe(1);
    expect(structured.services[0]?.id).toBe("sample-gateway");
    expect(structured.services[0]?.topics).toEqual(["auth", "payment-request"]);

    const text = (result.content as Array<{ type: string; text: string }>)[0]?.text ?? "";
    expect(JSON.parse(text)).toMatchObject({ count: 1 });
  });

  it("adds a resource URI to every search result", async () => {
    const result = await client.callTool({
      name: "search_docs",
      arguments: { query: "احراز هویت" },
    });
    const structured = result.structuredContent as {
      results: Array<{ service: string; topic: string; uri: string }>;
    };

    expect(structured.results[0]?.service).toBe("sample-gateway");
    expect(structured.results[0]?.uri).toMatch(/^irandev:\/\/docs\/sample-gateway\//);
  });

  it("returns get_doc metadata in structured content", async () => {
    const result = await client.callTool({
      name: "get_doc",
      arguments: { service: "sample-gateway", topic: "auth" },
    });
    const structured = result.structuredContent as {
      service: string;
      topic: string;
      version: string;
      lastVerified: string;
      content: string;
    };

    expect(structured.service).toBe("sample-gateway");
    expect(structured.topic).toBe("auth");
    expect(structured.version).toBe("1.0.0");
    expect(structured.lastVerified).toBe("2026-12-06");
    expect(structured.content).toContain("Authorization: Bearer");
  });
});

describe("documentation resources", () => {
  it("lists the catalog and every topic", async () => {
    const { resources } = await client.listResources();
    const uris = resources.map((resource) => resource.uri);

    expect(uris).toContain(CATALOG_URI);
    expect(uris).toContain("irandev://docs/sample-gateway/auth");
    expect(uris).toContain("irandev://docs/sample-gateway/payment-request");

    const topic = resources.find(
      (resource) => resource.uri === "irandev://docs/sample-gateway/auth",
    );
    expect(topic?.mimeType).toBe("text/markdown");
    expect(topic?.annotations?.audience).toContain("assistant");
  });

  it("exposes the URI template", async () => {
    const { resourceTemplates } = await client.listResourceTemplates();
    expect(resourceTemplates.map((template) => template.uriTemplate)).toContain(
      DOC_URI_TEMPLATE,
    );
  });

  it("reads the catalog as JSON", async () => {
    const result = await client.readResource({ uri: CATALOG_URI });
    expect(JSON.parse(textOf(result.contents[0]))).toMatchObject({ count: 1 });
  });

  it("reads a topic as markdown", async () => {
    const result = await client.readResource({
      uri: "irandev://docs/sample-gateway/auth",
    });
    expect(result.contents[0]?.mimeType).toBe("text/markdown");
    expect(textOf(result.contents[0])).toContain("Authorization: Bearer");
  });

  it("fails with a helpful error for an unknown resource", async () => {
    await expect(
      client.readResource({ uri: "irandev://docs/sample-gateway/nope" }),
    ).rejects.toThrow(/Valid topics: auth, payment-request/);
  });

  it("completes service and topic variables", async () => {
    const services = await client.complete({
      ref: { type: "ref/resource", uri: DOC_URI_TEMPLATE },
      argument: { name: "service", value: "sam" },
    });
    expect(services.completion.values).toEqual(["sample-gateway"]);

    const topics = await client.complete({
      ref: { type: "ref/resource", uri: DOC_URI_TEMPLATE },
      argument: { name: "topic", value: "a" },
      context: { arguments: { service: "sample-gateway" } },
    });
    expect(topics.completion.values).toEqual(["auth"]);
  });
});

describe("prompt templates", () => {
  it("lists the three workflow prompts with their arguments", async () => {
    const { prompts } = await client.listPrompts();
    expect(prompts.map((prompt) => prompt.name)).toEqual([
      "integrate-payment-gateway",
      "send-otp",
      "verify-webhook",
    ]);

    for (const prompt of prompts) {
      expect(prompt.description, prompt.name).toBeTruthy();
      expect(prompt.arguments?.map((argument) => argument.name), prompt.name).toEqual([
        "service",
        "task",
      ]);
    }
  });

  it("resolves a known service and keeps the task in the prompt text", async () => {
    const result = await client.getPrompt({
      name: "integrate-payment-gateway",
      arguments: { service: "sample-gateway", task: "پرداخت اشتراک" },
    });

    expect(result.messages).toHaveLength(1);
    expect(result.messages[0]?.role).toBe("user");
    const content = result.messages[0]?.content;
    const text = content && content.type === "text" ? content.text : "";

    expect(text).toContain("Service: sample-gateway (درگاه نمونه, payment)");
    expect(text).toContain("version 1.0.0, last verified 2026-12-06");
    expect(text).toContain("پرداخت اشتراک");
    expect(text).toContain("`payment-request`");
    expect(text).toContain("`verify-and-inquiry`");
    expect(text).toContain("`get_doc`");
  });

  it("falls back to list_services when no service is given", async () => {
    const result = await client.getPrompt({ name: "send-otp", arguments: {} });
    const content = result.messages[0]?.content;
    const text = content && content.type === "text" ? content.text : "";

    expect(text).toContain("Call `list_services` first");
    expect(text).toContain("Not specified. Ask the user");
    expect(text).toContain("`pattern-and-otp`");
  });

  it("lists valid services when the requested one does not exist", async () => {
    const result = await client.getPrompt({
      name: "verify-webhook",
      arguments: { service: "nope" },
    });
    const content = result.messages[0]?.content;
    const text = content && content.type === "text" ? content.text : "";

    expect(text).toContain('Service "nope" is not in the catalog.');
    expect(text).toContain("sample-gateway");
  });

  it("completes the service argument from the catalog", async () => {
    const completion = await client.complete({
      ref: { type: "ref/prompt", name: "integrate-payment-gateway" },
      argument: { name: "service", value: "sam" },
    });
    expect(completion.completion.values).toEqual(["sample-gateway"]);
  });
});

describe("error code resource", () => {
  it("exposes the errors template", async () => {
    const { resourceTemplates } = await client.listResourceTemplates();
    expect(resourceTemplates.map((template) => template.uriTemplate)).toContain(
      "irandev://errors/{code}",
    );
  });

  it("completes error codes from the docs", async () => {
    const completion = await client.complete({
      ref: { type: "ref/resource", uri: "irandev://errors/{code}" },
      argument: { name: "code", value: "40" },
    });
    expect(completion.completion.values).toContain("401");
  });

  it("reads a known code as JSON", async () => {
    const result = await client.readResource({ uri: "irandev://errors/401" });
    const payload = JSON.parse(textOf(result.contents[0])) as {
      code: string;
      count: number;
      hits: Array<{ service: string; line: string }>;
    };

    expect(payload.code).toBe("401");
    expect(payload.count).toBeGreaterThan(0);
    expect(payload.hits[0]?.service).toBe("sample-gateway");
    expect(payload.hits[0]?.line).toContain("401");
  });

  it("fails with a helpful error for a non-code", async () => {
    await expect(client.readResource({ uri: "irandev://errors/auth" })).rejects.toThrow(
      /is not an error code/,
    );
  });
});

describe("server identity", () => {
  it("reports the package name", () => {
    expect(client.getServerVersion()?.name).toBe(SERVER_NAME);
  });
});
