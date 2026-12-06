import type { DocsCatalog } from "./docs.js";
import type { SearchIndex } from "./search.js";

export interface ToolTextContent {
  type: "text";
  text: string;
}

export interface ToolResult {
  [key: string]: unknown;
  content: ToolTextContent[];
  isError?: boolean;
}

export interface ListServicesArgs {
  category?: string;
}

export interface SearchDocsArgs {
  query: string;
  service?: string;
  limit?: number;
}

export interface GetDocArgs {
  service: string;
  topic: string;
}

function text(value: string): ToolResult {
  return { content: [{ type: "text", text: value }] };
}

function error(value: string): ToolResult {
  return { content: [{ type: "text", text: value }], isError: true };
}

function json(value: unknown): ToolResult {
  return text(JSON.stringify(value, null, 2));
}

interface ServiceSummary {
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

/** `list_services`: all services, optionally filtered by category. */
export function listServices(catalog: DocsCatalog, args: ListServicesArgs = {}): ToolResult {
  const category = args.category?.trim();
  const categories = [...new Set(catalog.services.map((service) => service.meta.category))].sort();

  const services: ServiceSummary[] = catalog.services
    .filter(
      (service) =>
        !category || service.meta.category.toLowerCase() === category.toLowerCase(),
    )
    .map((service) => ({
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

  if (category && services.length === 0) {
    return json({
      count: 0,
      services,
      categories,
      message: `No services in category "${category}". Available categories: ${
        categories.join(", ") || "none"
      }.`,
    });
  }

  return json({ count: services.length, services, categories });
}

interface SearchDocsPayload {
  query: string;
  service: string | null;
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

/** `search_docs`: BM25 search across all indexed chunks. */
export function searchDocs(index: SearchIndex, args: SearchDocsArgs): ToolResult {
  const query = args.query?.trim() ?? "";
  if (!query) {
    return error("The `query` parameter is required and cannot be empty.");
  }

  const requestedService = args.service?.trim();
  let service: string | undefined;
  if (requestedService) {
    service = index.serviceIds.find(
      (id) => id.toLowerCase() === requestedService.toLowerCase(),
    );
    if (!service) {
      return error(
        `Service "${requestedService}" was not found. Available services: ${
          index.serviceIds.join(", ") || "none"
        }.`,
      );
    }
  }

  const results = index.search(query, { service, limit: args.limit });
  const payload: SearchDocsPayload = {
    query,
    service: service ?? null,
    count: results.length,
    results: results.map((result) => ({
      service: result.service,
      topic: result.topic,
      title: result.title,
      heading: result.heading,
      score: Number(result.score.toFixed(4)),
      snippet: result.snippet,
    })),
  };

  if (results.length === 0) {
    payload.message = service
      ? `No matches in service "${service}". Try fewer or more general words.`
      : "No matches. Try fewer or more general words.";
  }

  return json(payload);
}

/** `get_doc`: full markdown for one topic, with a freshness header and helpful errors. */
export function getDoc(catalog: DocsCatalog, args: GetDocArgs): ToolResult {
  const requestedService = args.service?.trim() ?? "";
  const service = catalog.services.find(
    (item) => item.meta.id.toLowerCase() === requestedService.toLowerCase(),
  );

  if (!service) {
    const available = catalog.services
      .map(
        (item) =>
          `- ${item.meta.id} (${item.meta.faName}): ${
            item.topics.map((topic) => topic.topic).join(", ") || "no topics"
          }`,
      )
      .join("\n");
    return error(
      `Service "${requestedService}" not found. Available services:\n${available || "- none"}`,
    );
  }

  if (service.topics.length === 0) {
    return error(`Service "${service.meta.id}" has no documentation topics yet.`);
  }

  const requestedTopic = args.topic?.trim() ?? "";
  const topic = service.topics.find(
    (item) => item.topic.toLowerCase() === requestedTopic.toLowerCase(),
  );

  if (!topic) {
    const valid = service.topics.map((item) => item.topic).sort().join(", ");
    return error(
      `Topic "${requestedTopic}" not found in service "${service.meta.id}". Valid topics: ${valid}.`,
    );
  }

  const header = [
    `Service: ${service.meta.id}`,
    `Version: ${service.meta.version}`,
    `Last verified: ${service.meta.lastVerified}`,
    service.meta.officialUrl ? `Official docs: ${service.meta.officialUrl}` : undefined,
  ]
    .filter((part): part is string => Boolean(part))
    .join(" · ");

  return text(`> ${header}\n\n---\n\n${topic.raw.replace(/^\uFEFF/, "")}`);
}
