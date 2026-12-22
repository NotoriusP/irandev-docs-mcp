/**
 * Local search engine: Persian text normalization and BM25 ranking.
 * Everything runs in-process; no external APIs and no native dependencies.
 */

export interface SearchChunk {
  /** Service id, e.g. `sample-gateway`. */
  service: string;
  /** Topic id from the markdown frontmatter, e.g. `auth`. */
  topic: string;
  /** Human readable document title. */
  title: string;
  /** `##` heading this chunk belongs to (or the document title for the intro). */
  heading: string;
  /** Markdown body of the chunk. */
  content: string;
  /** Frontmatter keywords, indexed with extra weight. */
  keywords: string[];
  /** Source file path, kept for debugging. */
  path: string;
  /** Display name of the service, from meta.json. */
  serviceName?: string;
  /** Persian display name of the service, from meta.json. */
  serviceFaName?: string;
  /** Service tags, from meta.json. */
  serviceTags?: string[];
  /** Service lastVerified date, from meta.json. */
  serviceLastVerified?: string;
}

export interface SearchResult {
  service: string;
  topic: string;
  title: string;
  heading: string;
  score: number;
  snippet: string;
}

export interface SearchOptions {
  /** Restrict results to one service id. */
  service?: string;
  /** Restrict results to one topic id, e.g. `errors`. */
  topic?: string;
  /** Maximum number of results (1-20, defaults to 5). */
  limit?: number;
}

/** Zero-width and bidirectional control characters (includes ZWNJ/ZWJ). */
const ZERO_WIDTH = /[\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF]/g;
/** Arabic diacritics (harakat) and tatweel. */
const DIACRITICS = /[\u064B-\u065F\u0670\u0640]/g;
/**
 * Letters and numbers in any script; everything else acts as a separator.
 * A leading minus is kept for numeric tokens so error codes like `-50` survive.
 */
const TOKEN_PATTERN = /-?\p{N}+|[\p{L}\p{N}]+/gu;

const K1 = 1.5;
const B = 0.75;
/** Headings, titles, keywords and service metadata are repeated this many times. */
const FIELD_WEIGHT = 2;
const DEFAULT_LIMIT = 5;
const MAX_LIMIT = 20;
const SNIPPET_LENGTH = 200;
/** Numeric tokens can be error codes (`-50`, `412`). */
const CODE_TOKEN = /^-?\p{N}+$/u;
/** Code-bearing queries get a small prior for the canonical `errors` topic. */
const CODE_TOPIC_BOOST = 1.35;

/**
 * Normalizes Persian/Arabic text for search:
 * - Arabic yeh/kaf (`ي`, `ك`), hamza on yeh (`ئ`) and alef variants become Persian forms
 * - Persian and Arabic-Indic digits become ASCII digits
 * - diacritics and tatweel are removed
 * - zero-width characters (ZWNJ, ZWJ, ...) become spaces
 * - whitespace runs collapse to a single space
 */
export function normalizePersian(input: string): string {
  if (!input) return "";

  let text = input.normalize("NFKC");
  text = text.replace(DIACRITICS, "");
  text = text.replace(/[يى]/g, "ی");
  text = text.replace(/ئ/g, "ی");
  text = text.replace(/ك/g, "ک");
  text = text.replace(/[أإآٱ]/g, "ا");
  text = text.replace(/[ةۀە]/g, "ه");
  text = text.replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0));
  text = text.replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660));
  text = text.replace(ZERO_WIDTH, " ");
  text = text.replace(/\s+/g, " ");

  return text.trim();
}

function primaryTokens(input: string): string[] {
  return normalizePersian(input).toLowerCase().match(TOKEN_PATTERN) ?? [];
}

/**
 * Tokens that only exist when zero-width characters are removed
 * ("آروان‌کلود" -> "آروانکلود"). Deduplicated with a Set.
 */
function joinedTokens(input: string, primary: string[]): string[] {
  const joined =
    normalizePersian(input.replace(ZERO_WIDTH, "")).toLowerCase().match(TOKEN_PATTERN) ?? [];
  const seen = new Set(primary);
  const extras: string[] = [];

  for (const token of joined) {
    if (!seen.has(token)) {
      seen.add(token);
      extras.push(token);
    }
  }

  return extras;
}

/** Normalizes and splits text into lowercase search tokens. */
export function tokenize(input: string): string[] {
  const primary = primaryTokens(input);
  return [...primary, ...joinedTokens(input, primary)];
}

/**
 * Query terms with weights: regular tokens weigh 1, ZWNJ-joined variants 0.5.
 * Keeps a half-space word from counting twice at full strength in BM25.
 */
function queryTermWeights(input: string): Map<string, number> {
  const weights = new Map<string, number>();
  const primary = primaryTokens(input);

  for (const term of primary) {
    weights.set(term, 1);
  }
  for (const term of joinedTokens(input, primary)) {
    if (!weights.has(term)) weights.set(term, 0.5);
  }

  return weights;
}

interface IndexedChunk {
  chunk: SearchChunk;
  termFrequency: Map<string, number>;
  length: number;
}

/**
 * First index in the raw text of a word whose normalized form matches a query
 * term. Searching the raw text directly avoids the index shift that happens
 * when normalization changes the string length (diacritics, NFKC, ...).
 */
function firstMatchIndex(raw: string, terms: string[]): number {
  const wordPattern = /[\p{L}\p{N}]+/gu;
  let match: RegExpExecArray | null;

  while ((match = wordPattern.exec(raw)) !== null) {
    const word = match[0];
    const normalized = normalizePersian(word).toLowerCase();
    const matches = terms.some(
      (term) =>
        normalized === term ||
        normalized.includes(term) ||
        (normalized.length >= 2 && term.includes(normalized)),
    );
    if (matches) return match.index;
  }

  return -1;
}

export function createSnippet(content: string, queryTerms: string[]): string {
  const plain = content
    .replace(/[#<>*_`~|]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!plain) return "";
  if (plain.length <= SNIPPET_LENGTH) return plain;

  const segments = plain.split(/(?<=[.!?؟])\s+/).filter(Boolean);
  let best = segments[0] ?? plain;
  let bestMatches = -1;

  for (const segment of segments) {
    const normalized = normalizePersian(segment).toLowerCase();
    const matches = queryTerms.reduce(
      (count, term) => (normalized.includes(term) ? count + 1 : count),
      0,
    );
    if (matches > bestMatches) {
      best = segment;
      bestMatches = matches;
    }
  }

  if (best.length <= SNIPPET_LENGTH) return best;

  // Center the window around the first matched term in the raw segment.
  const matchIndex = firstMatchIndex(best, queryTerms);
  const start =
    matchIndex < 0
      ? 0
      : Math.max(
          0,
          Math.min(matchIndex - Math.floor(SNIPPET_LENGTH / 3), best.length - SNIPPET_LENGTH),
        );
  const window = best.slice(start, start + SNIPPET_LENGTH).trim();
  const prefix = start > 0 ? "..." : "";
  const suffix = start + SNIPPET_LENGTH < best.length ? "..." : "";
  return `${prefix}${window}${suffix}`;
}

/**
 * In-memory BM25 index over documentation chunks.
 * Content is weighted once; title, heading, keywords and service metadata twice.
 */
export class SearchIndex {
  private readonly chunks: IndexedChunk[];
  private readonly documentFrequency = new Map<string, number>();
  private readonly averageLength: number;

  constructor(chunks: SearchChunk[] = []) {
    this.chunks = chunks.map((chunk) => this.indexChunk(chunk));

    for (const item of this.chunks) {
      for (const term of item.termFrequency.keys()) {
        this.documentFrequency.set(term, (this.documentFrequency.get(term) ?? 0) + 1);
      }
    }

    const totalLength = this.chunks.reduce((sum, item) => sum + item.length, 0);
    this.averageLength = this.chunks.length > 0 ? totalLength / this.chunks.length : 0;
  }

  get size(): number {
    return this.chunks.length;
  }

  /** Service ids present in the index, sorted for stable output. */
  get serviceIds(): string[] {
    return [...new Set(this.chunks.map((item) => item.chunk.service))].sort();
  }

  /** Topic ids present in the index, sorted for stable output. */
  get topicIds(): string[] {
    return [...new Set(this.chunks.map((item) => item.chunk.topic))].sort();
  }

  /** lastVerified of a service, taken from its chunks. */
  lastVerifiedOf(serviceId: string): string | undefined {
    return this.chunks.find((item) => item.chunk.service === serviceId)?.chunk.serviceLastVerified;
  }

  search(query: string, options: SearchOptions = {}): SearchResult[] {
    const terms = queryTermWeights(query);
    if (terms.size === 0 || this.chunks.length === 0) return [];

    const requestedLimit = options.limit ?? DEFAULT_LIMIT;
    const numericLimit = Number.isNaN(requestedLimit) ? DEFAULT_LIMIT : requestedLimit;
    const limit = Math.max(1, Math.min(Math.trunc(numericLimit), MAX_LIMIT));
    const codeTerms = [...terms.keys()].filter((term) => CODE_TOKEN.test(term));
    const results: SearchResult[] = [];

    for (const item of this.chunks) {
      if (options.service && item.chunk.service !== options.service) continue;
      if (options.topic && item.chunk.topic !== options.topic) continue;

      let score = 0;
      for (const [term, weight] of terms) {
        const frequency = item.termFrequency.get(term);
        if (!frequency) continue;

        const documentsWithTerm = this.documentFrequency.get(term) ?? 0;
        const idf = Math.log(
          1 + (this.chunks.length - documentsWithTerm + 0.5) / (documentsWithTerm + 0.5),
        );
        const denominator =
          frequency + K1 * (1 - B + (B * item.length) / (this.averageLength || 1));
        score += weight * idf * ((frequency * (K1 + 1)) / denominator);
      }

      if (score > 0) {
        // Error codes are canonical in the errors topic: if this chunk is the
        // errors page and actually contains one of the queried codes, prefer it.
        if (
          item.chunk.topic === "errors" &&
          codeTerms.some((term) => item.termFrequency.has(term))
        ) {
          score *= CODE_TOPIC_BOOST;
        }

        results.push({
          service: item.chunk.service,
          topic: item.chunk.topic,
          title: item.chunk.title,
          heading: item.chunk.heading,
          score,
          snippet: createSnippet(item.chunk.content, [...terms.keys()]),
        });
      }
    }

    results.sort(
      (left, right) =>
        right.score - left.score ||
        left.service.localeCompare(right.service) ||
        left.topic.localeCompare(right.topic) ||
        left.heading.localeCompare(right.heading),
    );

    return results.slice(0, limit);
  }

  private indexChunk(chunk: SearchChunk): IndexedChunk {
    const termFrequency = new Map<string, number>();
    let length = 0;

    const add = (text: string, weight: number): void => {
      const primary = primaryTokens(text);
      for (const term of primary) {
        termFrequency.set(term, (termFrequency.get(term) ?? 0) + weight);
        length += weight;
      }
      // Joined ZWNJ variants get half weight and do not inflate the length,
      // so one half-space word cannot double a chunk's BM25 score.
      for (const term of joinedTokens(text, primary)) {
        termFrequency.set(term, (termFrequency.get(term) ?? 0) + weight * 0.5);
      }
    };

    add(chunk.content, 1);
    add(chunk.heading, FIELD_WEIGHT);
    add(chunk.title, FIELD_WEIGHT);
    for (const keyword of chunk.keywords) add(keyword, FIELD_WEIGHT);
    add(chunk.service, FIELD_WEIGHT);
    add(chunk.serviceName ?? "", FIELD_WEIGHT);
    add(chunk.serviceFaName ?? "", FIELD_WEIGHT);
    for (const tag of chunk.serviceTags ?? []) add(tag, FIELD_WEIGHT);

    return { chunk, termFrequency, length };
  }
}
