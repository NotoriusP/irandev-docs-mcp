import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, extname, join } from "node:path";
import type { SearchChunk } from "./search.js";

export interface ServiceMeta {
  id: string;
  name: string;
  faName: string;
  category: string;
  version: string;
  lastVerified: string;
  officialUrl: string;
  tags: string[];
  /** Services this general guide applies to (empty/absent = every service). */
  appliesTo?: string[];
}

export interface DocTopic {
  service: string;
  topic: string;
  title: string;
  keywords: string[];
  /** Full file content, including frontmatter. */
  raw: string;
  /** Markdown body without frontmatter. */
  content: string;
  path: string;
}

export interface Service {
  meta: ServiceMeta;
  topics: DocTopic[];
  /** Path of the service's meta.json, when loaded from disk. */
  metaPath?: string;
}

export interface DocsCatalog {
  root: string;
  services: Service[];
  chunks: SearchChunk[];
}

export interface Frontmatter {
  data: Record<string, string | string[]>;
  body: string;
}

function cleanScalar(value: string): string {
  return value.trim().replace(/^["']|["']$/g, "").trim();
}

/**
 * Minimal YAML frontmatter reader for the fields this project uses.
 * Supports `key: value`, inline arrays (`[a, b]`) and `- item` lists.
 * A leading UTF-8 BOM (common from Windows editors) is ignored.
 */
export function parseFrontmatter(markdown: string): Frontmatter {
  const source = markdown.replace(/^\uFEFF/, "");
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(source);
  if (!match) return { data: {}, body: source };

  const data: Record<string, string | string[]> = {};
  const lines = (match[1] ?? "").split(/\r?\n/);
  let currentKey: string | null = null;

  for (const line of lines) {
    const listItem = /^\s*-\s+(.*)$/.exec(line);
    if (listItem && currentKey) {
      const existing = data[currentKey];
      const values = Array.isArray(existing) ? existing : existing ? [existing] : [];
      values.push(cleanScalar(listItem[1] ?? ""));
      data[currentKey] = values;
      continue;
    }

    const keyValue = /^([A-Za-z0-9_-]+)\s*:\s*(.*)$/.exec(line);
    if (!keyValue) continue;

    currentKey = keyValue[1] ?? null;
    if (!currentKey) continue;

    const rawValue = (keyValue[2] ?? "").trim();
    if (!rawValue) {
      data[currentKey] = [];
    } else if (rawValue.startsWith("[") && rawValue.endsWith("]")) {
      data[currentKey] = rawValue
        .slice(1, -1)
        .split(",")
        .map(cleanScalar)
        .filter(Boolean);
    } else {
      data[currentKey] = cleanScalar(rawValue);
    }
  }

  return { data, body: source.slice(match[0].length) };
}

export function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function asStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map(asString).filter(Boolean);
  }
  if (typeof value === "string") {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

interface FenceState {
  char: "`" | "~";
  length: number;
}

/**
 * Marks every line that belongs to a fenced code block (including the fence
 * lines themselves). Handles ``` and ~~~ fences, and nested/shorter fences.
 */
function fencedLines(lines: string[]): boolean[] {
  const flags: boolean[] = [];
  let fence: FenceState | null = null;

  for (const line of lines) {
    if (fence) {
      flags.push(true);
      const close = /^\s{0,3}(`{3,}|~{3,})\s*$/.exec(line);
      const marker = close?.[1];
      if (marker && marker[0] === fence.char && marker.length >= fence.length) {
        fence = null;
      }
      continue;
    }

    const open = /^\s{0,3}(`{3,}|~{3,})/.exec(line);
    const marker = open?.[1];
    if (marker) {
      fence = { char: marker[0] as "`" | "~", length: marker.length };
      flags.push(true);
      continue;
    }

    flags.push(false);
  }

  return flags;
}

/** First `# ` heading that is not inside a fenced code block. */
export function firstHeading(markdown: string): string | undefined {
  const lines = markdown.split(/\r?\n/);
  const fenced = fencedLines(lines);

  for (let index = 0; index < lines.length; index += 1) {
    if (fenced[index]) continue;
    const match = /^#\s+(.+?)\s*#*\s*$/.exec(lines[index] ?? "");
    if (match?.[1]) return match[1].trim();
  }

  return undefined;
}

/** Splits a topic into search chunks at every `##` heading outside code fences. */
export function splitIntoChunks(topic: DocTopic): SearchChunk[] {
  const sections: Array<{ heading: string; content: string }> = [];
  const lines = topic.content.split(/\r?\n/);
  const fenced = fencedLines(lines);
  let heading = topic.title;
  let buffer: string[] = [];

  const flush = (): void => {
    const content = buffer.join("\n").trim();
    if (content) sections.push({ heading, content });
  };

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index] ?? "";
    const h2 = fenced[index] ? null : /^##\s+(.+?)\s*#*\s*$/.exec(line);
    if (h2) {
      flush();
      heading = h2[1]?.trim() ?? topic.title;
      buffer = [];
    } else {
      buffer.push(line);
    }
  }
  flush();

  if (sections.length === 0) {
    sections.push({ heading: topic.title, content: topic.content.trim() });
  }

  return sections.map((section) => ({
    service: topic.service,
    topic: topic.topic,
    title: topic.title,
    heading: section.heading,
    content: section.content,
    keywords: topic.keywords,
    path: topic.path,
  }));
}

function readMeta(path: string, fallbackId: string): ServiceMeta {
  let parsed: unknown;
  try {
    parsed = JSON.parse(readFileSync(path, "utf8").replace(/^\uFEFF/, ""));
  } catch (error) {
    throw new Error(`Invalid meta.json at ${path}: ${(error as Error).message}`);
  }

  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    const kind =
      parsed === null ? "null" : Array.isArray(parsed) ? "array" : typeof parsed;
    throw new Error(`Invalid meta.json at ${path}: expected a JSON object, got ${kind}.`);
  }

  const record = parsed as Record<string, unknown>;
  const name = asString(record.name) || fallbackId;
  const appliesTo = asStringArray(record.appliesTo);
  return {
    id: asString(record.id) || fallbackId,
    name,
    faName: asString(record.faName) || name,
    category: asString(record.category) || "uncategorized",
    version: asString(record.version) || "0.0.0",
    lastVerified: asString(record.lastVerified) || "unknown",
    officialUrl: asString(record.officialUrl),
    tags: asStringArray(record.tags),
    ...(appliesTo.length > 0 ? { appliesTo } : {}),
  };
}

/**
 * Loads every `docs/<service-id>/` folder: `meta.json` plus all markdown topics.
 * Fails fast on malformed metadata or duplicate service/topic ids.
 */
export function loadDocs(root: string): DocsCatalog {
  if (!existsSync(root)) {
    throw new Error(`Docs directory not found: ${root}`);
  }

  const services: Service[] = [];
  const chunks: SearchChunk[] = [];
  const seenServiceIds = new Map<string, string>();

  const directories = readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();

  for (const directory of directories) {
    const serviceRoot = join(root, directory);
    const metaPath = join(serviceRoot, "meta.json");
    if (!existsSync(metaPath)) continue;

    const meta = readMeta(metaPath, directory);
    const serviceKey = meta.id.toLowerCase();
    const duplicateService = seenServiceIds.get(serviceKey);
    if (duplicateService) {
      throw new Error(
        `Duplicate service id "${meta.id}" declared in ${duplicateService} and ${metaPath}.`,
      );
    }
    seenServiceIds.set(serviceKey, metaPath);

    const topics: DocTopic[] = [];
    const seenTopics = new Map<string, string>();

    const markdownFiles = readdirSync(serviceRoot, { withFileTypes: true })
      .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith(".md"))
      .map((entry) => entry.name)
      .sort();

    for (const file of markdownFiles) {
      const path = join(serviceRoot, file);
      const raw = readFileSync(path, "utf8");
      const { data, body } = parseFrontmatter(raw);
      const topic = asString(data.topic) || basename(file, extname(file));
      const title = asString(data.title) || firstHeading(body) || topic;
      const keywords = asStringArray(data.keywords);

      const duplicateTopic = seenTopics.get(topic.toLowerCase());
      if (duplicateTopic) {
        throw new Error(
          `Duplicate topic "${topic}" in service "${meta.id}": ${duplicateTopic} and ${path}.`,
        );
      }
      seenTopics.set(topic.toLowerCase(), path);

      const doc: DocTopic = {
        service: meta.id,
        topic,
        title,
        keywords,
        raw,
        content: body,
        path,
      };

      topics.push(doc);
      chunks.push(
        ...splitIntoChunks(doc).map((chunk) => ({
          ...chunk,
          serviceName: meta.name,
          serviceFaName: meta.faName,
          serviceTags: meta.tags,
          serviceLastVerified: meta.lastVerified,
        })),
      );
    }

    topics.sort((left, right) => left.topic.localeCompare(right.topic));
    services.push({ meta, topics, metaPath });
  }

  services.sort((left, right) => left.meta.id.localeCompare(right.meta.id));

  return { root, services, chunks };
}
