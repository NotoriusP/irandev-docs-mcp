import type { DocsCatalog, DocTopic } from "./docs.js";
import { splitIntoChunks } from "./docs.js";
import { freshnessOf, freshnessWarning } from "./freshness.js";
import { docUri, findService, findTopic } from "./resources.js";
import type { SearchIndex } from "./search.js";

export interface ToolTextContent {
  type: "text";
  text: string;
}

export interface ToolResult {
  [key: string]: unknown;
  content: ToolTextContent[];
  /** Typed result for clients that support MCP structured output. */
  structuredContent?: Record<string, unknown>;
  isError?: boolean;
}

export interface ListServicesArgs {
  category?: string;
}

export interface SearchDocsArgs {
  query: string;
  service?: string;
  topic?: string;
  limit?: number;
}

export interface GetDocArgs {
  service: string;
  topic: string;
}

export interface CompareDocsArgs {
  services: string[];
  /** Topic id shared by every service, e.g. `verify-and-inquiry`. */
  topic?: string;
  /** Used to pick one topic per service when `topic` is omitted. */
  query?: string;
  /** Include the full markdown of each topic in the text output. */
  includeContent?: boolean;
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

/** Text for older clients plus the same payload as structured content. */
function structured(value: ListServicesPayload | SearchDocsPayload): ToolResult {
  return {
    content: [{ type: "text", text: JSON.stringify(value, null, 2) }],
    structuredContent: value as unknown as Record<string, unknown>,
  };
}

export interface ServiceSummary {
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

export interface ListServicesPayload {
  count: number;
  services: ServiceSummary[];
  categories: string[];
  message?: string;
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

  return structured({ count: services.length, services, categories });
}

export interface SearchDocsPayload {
  query: string;
  service: string | null;
  topic: string | null;
  count: number;
  results: SearchResult[];
  message?: string;
}

export interface SearchResult {
  service: string;
  topic: string;
  title: string;
  heading: string;
  score: number;
  snippet: string;
  /** MCP resource URI for the full topic. */
  uri: string;
  /** Service's lastVerified date. */
  lastVerified: string;
  /** True when lastVerified is older than the staleness threshold. */
  stale: boolean;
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

  const requestedTopic = args.topic?.trim();
  let topic: string | undefined;
  if (requestedTopic) {
    topic = index.topicIds.find((id) => id.toLowerCase() === requestedTopic.toLowerCase());
    if (!topic) {
      return error(
        `Topic "${requestedTopic}" was not found. Available topics: ${
          index.topicIds.join(", ") || "none"
        }.`,
      );
    }
  }

  const results = index.search(query, { service, topic, limit: args.limit });
  const verifiedOf = (serviceId: string): string =>
    index.lastVerifiedOf(serviceId) ?? "unknown";
  const payload: SearchDocsPayload = {
    query,
    service: service ?? null,
    topic: topic ?? null,
    count: results.length,
    results: results.map((result) => {
      const lastVerified = verifiedOf(result.service);
      return {
        service: result.service,
        topic: result.topic,
        title: result.title,
        heading: result.heading,
        score: Number(result.score.toFixed(4)),
        snippet: result.snippet,
        uri: docUri(result.service, result.topic),
        lastVerified,
        stale: freshnessOf(lastVerified).stale,
      };
    }),
  };

  if (results.length === 0) {
    const scope = [service && `service "${service}"`, topic && `topic "${topic}"`]
      .filter(Boolean)
      .join(" and ");
    payload.message = scope
      ? `No matches in ${scope}. Try fewer or more general words.`
      : "No matches. Try fewer or more general words.";
  } else if (payload.results.some((result) => result.stale)) {
    payload.message = "Some results come from docs that are older than the staleness threshold; check the official docs before relying on them.";
  }

  return structured(payload);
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

  const warning = freshnessWarning(freshnessOf(service.meta.lastVerified), service.meta.officialUrl);
  const block = [`> ${header}`, warning ? `>\n> ${warning}` : ""]
    .filter(Boolean)
    .join("\n");

  return text(`${block}\n\n---\n\n${topic.raw.replace(/^\uFEFF/, "")}`);
}

/** `get_doc` with structured metadata; the markdown stays in `content[0].text`. */
export function getDocStructured(catalog: DocsCatalog, args: GetDocArgs): ToolResult {
  const result = getDoc(catalog, args);
  if (result.isError) return result;

  const service = catalog.services.find(
    (item) => item.meta.id.toLowerCase() === (args.service ?? "").trim().toLowerCase(),
  );
  const topic = service?.topics.find(
    (item) => item.topic.toLowerCase() === (args.topic ?? "").trim().toLowerCase(),
  );
  if (!service || !topic) return result;

  const freshness = freshnessOf(service.meta.lastVerified);

  return {
    ...result,
    structuredContent: {
      service: service.meta.id,
      topic: topic.topic,
      title: topic.title,
      version: service.meta.version,
      lastVerified: service.meta.lastVerified,
      ageDays: freshness.ageDays,
      stale: freshness.stale,
      officialUrl: service.meta.officialUrl,
      uri: docUri(service.meta.id, topic.topic),
      content: result.content[0]?.text ?? "",
    },
  };
}

export interface CompareEntry {
  service: string;
  /** Persian display name of the service. */
  faName: string;
  version: string;
  lastVerified: string;
  officialUrl: string;
  topic: string;
  title: string;
  uri: string;
  /** Outbound links found in the topic, deduplicated. */
  links: string[];
  /** HTTP verbs + paths found in the topic, e.g. `POST /v1/payments`. */
  endpoints: string[];
  /** `##` headings of the topic, in document order. */
  sections: string[];
  /** Full markdown with the freshness header, when includeContent is set. */
  content?: string;
}

export interface CompareDocsPayload {
  topic: string | null;
  query: string | null;
  count: number;
  entries: CompareEntry[];
  missing: Array<{ service: string; reason: string; topics?: string[] }>;
  message?: string;
}

const LINK_PATTERN = /https?:\/\/[^\s<>()[\]]+/g;
const ENDPOINT_PATTERN = /\b(GET|POST|PUT|PATCH|DELETE)\s+(\/[^\s`"'<>]*)/g;

function uniq(values: string[]): string[] {
  return [...new Set(values)];
}

/** Small facts about a topic that make side-by-side comparison useful. */
function topicFacts(topic: DocTopic): Pick<CompareEntry, "links" | "endpoints" | "sections"> {
  const links = uniq(
    (topic.content.match(LINK_PATTERN) ?? []).map((link) => link.replace(/[.,،;:]+$/, "")),
  );
  const endpoints = uniq(
    [...topic.content.matchAll(ENDPOINT_PATTERN)].map(
      (match) => `${match[1]} ${match[2]?.replace(/[.,،;:]+$/, "") ?? ""}`.trim(),
    ),
  );
  const sections = splitIntoChunks(topic)
    .map((chunk) => chunk.heading)
    .filter((heading, position, all) => all.indexOf(heading) === position);

  return { links, endpoints, sections };
}

function compareEntry(service: DocsCatalog["services"][number], topic: DocTopic): CompareEntry {
  return {
    service: service.meta.id,
    faName: service.meta.faName,
    version: service.meta.version,
    lastVerified: service.meta.lastVerified,
    officialUrl: service.meta.officialUrl,
    topic: topic.topic,
    title: topic.title,
    uri: docUri(service.meta.id, topic.topic),
    ...topicFacts(topic),
  };
}

/**
 * `compare_docs`: the same topic (or the best topic for `query`) across
 * several services, as a compact fact table. With `includeContent` the full
 * markdown of each topic is appended for a deep read.
 */
export function compareDocs(
  catalog: DocsCatalog,
  index: SearchIndex,
  args: CompareDocsArgs,
): ToolResult {
  const raw = (args.services ?? []).map((service) => service.trim().toLowerCase()).filter(Boolean);
  if (raw.length === 0) {
    return error("The `services` parameter is required: pass at least one service id.");
  }
  if (raw.length > 8) {
    return error("At most 8 services can be compared at once.");
  }
  const requested = uniq(raw);

  const topicId = args.topic?.trim();
  const query = args.query?.trim();
  if (!topicId && !query) {
    return error("Pass `topic` (same topic in every service) or `query` to pick it per service.");
  }

  const entries: CompareEntry[] = [];
  const missing: CompareDocsPayload["missing"] = [];

  for (const serviceId of requested) {
    const service = findService(catalog, serviceId);
    if (!service) {
      missing.push({ service: serviceId, reason: "unknown service" });
      continue;
    }

    let topic = topicId ? findTopic(service, topicId) : undefined;
    if (topicId && !topic) {
      missing.push({
        service: service.meta.id,
        reason: `no topic "${topicId}"`,
        topics: service.topics.map((item) => item.topic).sort(),
      });
      continue;
    }

    if (!topic && query) {
      const hit = index.search(query, { service: service.meta.id, limit: 1 })[0];
      topic = hit ? findTopic(service, hit.topic) : undefined;
      if (!topic) {
        missing.push({ service: service.meta.id, reason: `no match for "${query}"` });
        continue;
      }
    }

    if (!topic) {
      missing.push({ service: service.meta.id, reason: "no topic selected" });
      continue;
    }

    const entry = compareEntry(service, topic);
    if (args.includeContent) {
      entry.content = getDoc(catalog, { service: service.meta.id, topic: topic.topic }).content[0]
        ?.text;
    }
    entries.push(entry);
  }

  const payload: CompareDocsPayload = {
    topic: topicId ?? null,
    query: query ?? null,
    count: entries.length,
    entries,
    missing,
  };

  const lines: string[] = [];
  lines.push(
    `Comparison${topicId ? ` of topic "${topicId}"` : ` for query "${query}"`} across ${
      requested.length
    } service(s): ${entries.length} found, ${missing.length} missing.`,
  );
  if (missing.length > 0) {
    lines.push(
      ...missing.map(
        (item) =>
          `- ${item.service}: ${item.reason}${
            item.topics ? ` (topics: ${item.topics.join(", ")})` : ""
          }`,
      ),
    );
  }

  for (const entry of entries) {
    lines.push("", `## ${entry.service} (${entry.faName})`);
    lines.push(
      `- Topic: ${entry.topic} — ${entry.title}`,
      `- Version: ${entry.version} · Last verified: ${entry.lastVerified}`,
      entry.officialUrl ? `- Official docs: ${entry.officialUrl}` : "- Official docs: (none)",
      `- Resource: ${entry.uri}`,
    );
    if (entry.sections.length > 0) lines.push(`- Sections: ${entry.sections.join(" | ")}`);
    if (entry.endpoints.length > 0) lines.push(`- Endpoints: ${entry.endpoints.join(", ")}`);
    if (entry.links.length > 0) lines.push(`- Links: ${entry.links.slice(0, 10).join(", ")}`);
    if (entry.content) lines.push("", entry.content);
  }

  return {
    content: [{ type: "text", text: lines.join("\n") }],
    structuredContent: payload as unknown as Record<string, unknown>,
  };
}
