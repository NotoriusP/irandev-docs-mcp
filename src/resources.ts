import { McpServer, ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";
import { ErrorCode, McpError, type Resource } from "@modelcontextprotocol/sdk/types.js";
import type { DocsCatalog, DocTopic, Service, ServiceMeta } from "./docs.js";

/** URI scheme for documentation exposed as MCP resources. */
export const DOCS_URI_SCHEME = "irandev";

/** Static resource that lists every service and its topics. */
export const CATALOG_URI = `${DOCS_URI_SCHEME}://services`;

/** Resource template for one documentation topic. */
export const DOC_URI_TEMPLATE = `${DOCS_URI_SCHEME}://docs/{service}/{topic}`;

export function docUri(service: string, topic: string): string {
  return `${DOCS_URI_SCHEME}://docs/${encodeURIComponent(service)}/${encodeURIComponent(topic)}`;
}

interface CatalogService {
  id: string;
  name: string;
  faName: string;
  category: string;
  version: string;
  lastVerified: string;
  officialUrl: string;
  tags: string[];
  topics: string[];
}

export interface CatalogPayload {
  count: number;
  services: CatalogService[];
  categories: string[];
}

/** Same shape as the `list_services` tool payload, reused by the catalog resource. */
export function catalogPayload(catalog: DocsCatalog): CatalogPayload {
  const services = catalog.services.map((service) => ({
    id: service.meta.id,
    name: service.meta.name,
    faName: service.meta.faName,
    category: service.meta.category,
    version: service.meta.version,
    lastVerified: service.meta.lastVerified,
    officialUrl: service.meta.officialUrl,
    tags: service.meta.tags,
    topics: service.topics.map((topic) => topic.topic).sort(),
  }));

  return {
    count: services.length,
    services,
    categories: [...new Set(services.map((service) => service.category))].sort(),
  };
}

export function findService(catalog: DocsCatalog, serviceId: string): Service | undefined {
  const wanted = serviceId.trim().toLowerCase();
  return catalog.services.find((service) => service.meta.id.toLowerCase() === wanted);
}

export function findTopic(service: Service, topicId: string): DocTopic | undefined {
  const wanted = topicId.trim().toLowerCase();
  return service.topics.find((topic) => topic.topic.toLowerCase() === wanted);
}

/** Turns `2026-12-06` into an ISO timestamp, or drops the annotation. */
function lastModified(meta: ServiceMeta): string | undefined {
  if (!/^\d{4}-\d{2}-\d{2}/.test(meta.lastVerified)) return undefined;
  const date = new Date(meta.lastVerified);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

function topicResource(service: Service, topic: DocTopic): Resource {
  const modified = lastModified(service.meta);

  return {
    uri: docUri(service.meta.id, topic.topic),
    name: `${service.meta.id}/${topic.topic}`,
    title: topic.title,
    description: `${topic.title} — ${service.meta.name} (${service.meta.version}). Last verified: ${service.meta.lastVerified}.`,
    mimeType: "text/markdown",
    annotations: {
      audience: ["assistant"],
      priority: 0.8,
      ...(modified ? { lastModified: modified } : {}),
    },
  };
}

/**
 * Registers the documentation as MCP resources:
 * - `irandev://services` — JSON catalog of every service and topic.
 * - `irandev://docs/{service}/{topic}` — one markdown topic.
 *
 * Clients that do not support resources can keep using `get_doc`.
 */
export function registerDocResources(server: McpServer, catalog: DocsCatalog): void {
  const payload = catalogPayload(catalog);

  server.registerResource(
    "service-catalog",
    CATALOG_URI,
    {
      title: "Iranian developer service catalog",
      description:
        "All services in this offline documentation catalog, with ids, categories, versions, freshness dates and topic ids.",
      mimeType: "application/json",
    },
    async (uri) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: "application/json",
          text: JSON.stringify(payload, null, 2),
        },
      ],
    }),
  );

  const template = new ResourceTemplate(DOC_URI_TEMPLATE, {
    list: async () => ({
      resources: catalog.services.flatMap((service) =>
        service.topics.map((topic) => topicResource(service, topic)),
      ),
    }),
    complete: {
      service: (value) =>
        catalog.services
          .map((service) => service.meta.id)
          .filter((id) => id.toLowerCase().startsWith(value.toLowerCase())),
      topic: (value, context) => {
        const requested = context?.arguments?.service;
        const serviceIds = requested
          ? [requested]
          : catalog.services.map((service) => service.meta.id);

        return serviceIds.flatMap((serviceId) => {
          const service = findService(catalog, serviceId);
          return service
            ? service.topics
                .map((topic) => topic.topic)
                .filter((topic) => topic.toLowerCase().startsWith(value.toLowerCase()))
            : [];
        });
      },
    },
  });

  server.registerResource(
    "documentation-topic",
    template,
    {
      title: "Documentation topic",
      description:
        "Full markdown for one service topic. URI shape: irandev://docs/{service}/{topic}.",
      mimeType: "text/markdown",
    },
    async (uri, variables) => {
      const serviceId = String(variables.service ?? "");
      const topicId = String(variables.topic ?? "");
      const service = findService(catalog, serviceId);

      if (!service) {
        throw new McpError(
          ErrorCode.InvalidParams,
          `Resource not found: service "${serviceId}" does not exist. Read ${CATALOG_URI} for valid services and topics.`,
        );
      }

      const topic = findTopic(service, topicId);
      if (!topic) {
        const valid = service.topics.map((item) => item.topic).sort().join(", ");
        throw new McpError(
          ErrorCode.InvalidParams,
          `Resource not found: topic "${topicId}" does not exist in service "${service.meta.id}". Valid topics: ${valid}.`,
        );
      }

      return {
        contents: [
          {
            uri: uri.href,
            mimeType: "text/markdown",
            text: topic.raw.replace(/^\uFEFF/, ""),
          },
        ],
      };
    },
  );
}
