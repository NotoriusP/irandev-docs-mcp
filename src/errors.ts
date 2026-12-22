import { McpServer, ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";
import { ErrorCode, McpError } from "@modelcontextprotocol/sdk/types.js";
import type { DocsCatalog, DocTopic, Service } from "./docs.js";
import { docUri, DOCS_URI_SCHEME } from "./resources.js";

/** Resource template for one error code across every service. */
export const ERROR_URI_TEMPLATE = `${DOCS_URI_SCHEME}://errors/{code}`;

export interface ErrorHit {
  service: string;
  faName: string;
  version: string;
  lastVerified: string;
  topic: string;
  title: string;
  uri: string;
  /** Table row or line that mentions the code, markdown kept. */
  line: string;
}

export interface ErrorLookupPayload {
  code: string;
  count: number;
  hits: ErrorHit[];
  message?: string;
}

/**
 * Code tokens: `-50`, `101`, `E-402`. A bare number is only accepted when the
 * whole input is numeric (`412` ok, `1.2` not).
 */
const CODE_PATTERN = /^-?(?:[A-Za-z]+-)?\d+[A-Za-z]?$/;

/**
 * Lines that mention `code` as a whole token: `-50` must not match `-500` or
 * `-501`, and `101` must not match `1010`.
 */
export function linesWithCode(content: string, code: string): string[] {
  const escaped = code.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`(?<![\\w-])${escaped}(?![\\w])`);

  return content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => pattern.test(line));
}

/** Table rows name the code's meaning; prose lines often just mention it. */
function isTableRow(line: string): boolean {
  return line.startsWith("|");
}

/** Matching lines, table rows first, order stable inside each group. */
function matchingLines(content: string, code: string): string[] {
  const lines = linesWithCode(content, code);
  return [...lines.filter(isTableRow), ...lines.filter((line) => !isTableRow(line))];
}
/** The `errors` topic is searched first, then any other topic that mentions the code. */
function lookupTopic(service: Service, code: string): DocTopic | undefined {
  const ordered = [
    ...service.topics.filter((topic) => topic.topic === "errors"),
    ...service.topics.filter((topic) => topic.topic !== "errors"),
  ];

  return ordered.find((topic) => linesWithCode(topic.content, code).length > 0);
}

/** Pure lookup used by the `irandev://errors/{code}` resource. */
export function lookupErrorCode(catalog: DocsCatalog, rawCode: string): ErrorLookupPayload {
  const code = rawCode.trim();
  if (!CODE_PATTERN.test(code)) {
    return {
      code,
      count: 0,
      hits: [],
      message: `"${code}" is not an error code. Pass a number like -50, 101 or 412.`,
    };
  }

  const hits: ErrorHit[] = [];
  for (const service of catalog.services) {
    const topic = lookupTopic(service, code);
    if (!topic) continue;

    hits.push({
      service: service.meta.id,
      faName: service.meta.faName,
      version: service.meta.version,
      lastVerified: service.meta.lastVerified,
      topic: topic.topic,
      title: topic.title,
      uri: docUri(service.meta.id, topic.topic),
      line: matchingLines(topic.content, code)[0] ?? "",
    });
  }

  hits.sort((left, right) => left.service.localeCompare(right.service));

  const payload: ErrorLookupPayload = { code, count: hits.length, hits };
  if (hits.length === 0) {
    payload.message = `No documentation mentions the code "${code}". Check the service's errors topic, or the code may be provider-specific.`;
  }
  return payload;
}

/** Registers `irandev://errors/{code}`, with completion over known error codes. */
export function registerErrorResource(server: McpServer, catalog: DocsCatalog): void {
  /** Numeric-looking tokens from every topic, computed once at startup. */
  const knownCodes: string[] = (() => {
    const codes = new Set<string>();
    for (const service of catalog.services) {
      for (const topic of service.topics) {
        for (const match of topic.content.matchAll(/(?<![\w-])-?(?:[A-Za-z]+-)?\d+[A-Za-z]?(?![\w])/g)) {
          codes.add(match[0]);
        }
      }
    }
    return [...codes].sort();
  })();

  const template = new ResourceTemplate(ERROR_URI_TEMPLATE, {
    list: undefined,
    complete: {
      code: (value) =>
        knownCodes.filter((code) => code.toLowerCase().startsWith(value.toLowerCase())),
    },
  });

  server.registerResource(
    "error-code",
    template,
    {
      title: "Error code lookup",
      description:
        "Every service that documents an error code, with the matching line. URI shape: irandev://errors/{code}.",
      mimeType: "application/json",
    },
    async (uri, variables) => {
      const code = String(variables.code ?? "");
      const payload = lookupErrorCode(catalog, code);

      if (payload.hits.length === 0 && !CODE_PATTERN.test(code.trim())) {
        throw new McpError(
          ErrorCode.InvalidParams,
          `Resource not found: "${code}" is not an error code. Use a value like -50, 101 or 412.`,
        );
      }

      return {
        contents: [
          {
            uri: uri.href,
            mimeType: "application/json",
            text: JSON.stringify(payload, null, 2),
          },
        ],
      };
    },
  );
}
