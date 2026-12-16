import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import pkg from "../package.json" with { type: "json" };
import type { DocsCatalog } from "./docs.js";
import { getDocStructured, listServices, searchDocs } from "./handlers.js";
import { registerDocResources } from "./resources.js";
import { SearchIndex } from "./search.js";

export const SERVER_NAME = "irandev-docs-mcp";
export const SERVER_VERSION: string = pkg.version;

/** Short usage guide sent with the server handshake. */
export const SERVER_INSTRUCTIONS = [
  "Offline documentation for Iranian developer APIs.",
  "For a task: call list_services when you do not know the service id; call search_docs with the user's wording (Persian or English) to find the right topic; then call get_doc for that service and topic.",
  "Docs are also exposed as resources: irandev://services for the catalog and irandev://docs/{service}/{topic} for a topic.",
  "Do not invent endpoints, parameters or error codes. Always answer from the returned documentation, and mention the service version and lastVerified date when it matters.",
].join(" ");

const readOnlyAnnotations = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
} as const;

const serviceSummarySchema = z.object({
  id: z.string(),
  name: z.string(),
  faName: z.string(),
  category: z.string(),
  version: z.string(),
  lastVerified: z.string(),
  officialUrl: z.string(),
  tags: z.array(z.string()),
  topics: z.array(z.string()),
});

const listServicesOutputSchema = {
  count: z.number(),
  services: z.array(serviceSummarySchema),
  categories: z.array(z.string()),
  message: z.string().optional(),
};

const searchDocsOutputSchema = {
  query: z.string(),
  service: z.string().nullable(),
  count: z.number(),
  results: z.array(
    z.object({
      service: z.string(),
      topic: z.string(),
      title: z.string(),
      heading: z.string(),
      score: z.number(),
      snippet: z.string(),
      uri: z.string(),
    }),
  ),
  message: z.string().optional(),
};

const getDocOutputSchema = {
  service: z.string(),
  topic: z.string(),
  title: z.string(),
  version: z.string(),
  lastVerified: z.string(),
  officialUrl: z.string(),
  uri: z.string(),
  content: z.string(),
};

/**
 * Builds the MCP server: an instructions hint, three read-only tools with
 * structured output, and the docs as resources.
 * The docs catalog is indexed once, in memory, at startup.
 */
export function createServer(catalog: DocsCatalog): McpServer {
  const index = new SearchIndex(catalog.chunks);
  const server = new McpServer(
    { name: SERVER_NAME, version: SERVER_VERSION },
    { instructions: SERVER_INSTRUCTIONS },
  );

  server.registerTool(
    "list_services",
    {
      title: "List services",
      description:
        "List every documentation service (Iranian developer API) available offline, with id, name, faName, category, version, lastVerified date and topic ids. Optionally filter by category.",
      inputSchema: {
        category: z
          .string()
          .optional()
          .describe('Optional category filter, e.g. "payment" or "sms".'),
      },
      outputSchema: listServicesOutputSchema,
      annotations: readOnlyAnnotations,
    },
    async (args) => listServices(catalog, args),
  );

  server.registerTool(
    "search_docs",
    {
      title: "Search docs",
      description:
        "Search the offline documentation with a Persian-aware BM25 engine. Arabic/Persian letter variants, Persian digits, ZWNJ and diacritics are normalized automatically. Returns the best matching chunks with service, topic, heading, score, a snippet and the resource URI of the full topic.",
      inputSchema: {
        query: z.string().describe("Search query, in Persian or English."),
        service: z
          .string()
          .optional()
          .describe("Optional service id to restrict the search, e.g. \"zarinpal\"."),
        limit: z
          .number()
          .int()
          .min(1)
          .max(20)
          .optional()
          .describe("Maximum number of results (default 5, max 20)."),
      },
      outputSchema: searchDocsOutputSchema,
      annotations: readOnlyAnnotations,
    },
    async (args) => searchDocs(index, args),
  );

  server.registerTool(
    "get_doc",
    {
      title: "Get document",
      description:
        "Return the full markdown content of one documentation topic, plus its version and freshness metadata. If the service or topic does not exist, the error lists valid services/topics.",
      inputSchema: {
        service: z.string().describe('Service id, e.g. "zarinpal".'),
        topic: z.string().describe('Topic id, e.g. "payment-request" or "errors".'),
      },
      outputSchema: getDocOutputSchema,
      annotations: readOnlyAnnotations,
    },
    async (args) => getDocStructured(catalog, args),
  );

  registerDocResources(server, catalog);

  return server;
}
