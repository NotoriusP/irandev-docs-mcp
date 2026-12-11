import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import pkg from "../package.json" with { type: "json" };
import type { DocsCatalog } from "./docs.js";
import { getDoc, listServices, searchDocs } from "./handlers.js";
import { SearchIndex } from "./search.js";

export const SERVER_NAME = "irandev-docs-mcp";
export const SERVER_VERSION: string = pkg.version;

/**
 * Builds the MCP server and registers the three Phase 1 tools.
 * The docs catalog is indexed once, in memory, at startup.
 */
export function createServer(catalog: DocsCatalog): McpServer {
  const index = new SearchIndex(catalog.chunks);
  const server = new McpServer({ name: SERVER_NAME, version: SERVER_VERSION });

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
    },
    async (args) => listServices(catalog, args),
  );

  server.registerTool(
    "search_docs",
    {
      title: "Search docs",
      description:
        "Search the offline documentation with a Persian-aware BM25 engine. Arabic/Persian letter variants, Persian digits, ZWNJ and diacritics are normalized automatically. Returns the best matching chunks with service, topic, heading, score and a snippet.",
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
    },
    async (args) => searchDocs(index, args),
  );

  server.registerTool(
    "get_doc",
    {
      title: "Get document",
      description:
        "Return the full markdown content of one documentation topic. If the service or topic does not exist, the error lists valid services/topics.",
      inputSchema: {
        service: z.string().describe('Service id, e.g. "zarinpal".'),
        topic: z.string().describe('Topic id, e.g. "payment-request" or "errors".'),
      },
    },
    async (args) => getDoc(catalog, args),
  );

  return server;
}
