/**
 * Scaffolding for a new documentation service: `npm run new-service -- <id> ...`
 * The pure part (argument parsing and file contents) lives here so it is testable;
 * writing to disk happens in the CLI entry.
 */

export interface NewServiceOptions {
  id: string;
  name: string;
  faName: string;
  category: string;
  officialUrl: string;
  version: string;
  lastVerified: string;
  topics: string[];
  tags: string[];
}

/** Topic ids every service should have by convention. */
export const DEFAULT_TOPICS = ["overview", "errors"];

export interface FileToWrite {
  /** Path relative to the docs root. */
  path: string;
  content: string;
}

/** Extracts `--key value` / `--key=value` pairs plus the first positional argument (`_`). */
export function parseFlags(args: string[]): Record<string, string> {
  const flags: Record<string, string> = {};

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (arg === undefined) continue;

    if (!arg.startsWith("--")) {
      if (flags._ === undefined) flags._ = arg;
      continue;
    }

    const equals = arg.indexOf("=");
    if (equals !== -1) {
      flags[arg.slice(2, equals)] = arg.slice(equals + 1);
      continue;
    }

    const value = args[index + 1];
    if (value === undefined || value.startsWith("--")) {
      flags[arg.slice(2)] = "";
      continue;
    }
    flags[arg.slice(2)] = value;
    index += 1;
  }

  return flags;
}

/** Local calendar date as YYYY-MM-DD (UTC would be a day off around midnight in +03:30). */
export function localDate(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Validates and fills the options; throws on missing or malformed input. */
export function newServiceOptions(
  args: string[],
  today: string = localDate(),
): NewServiceOptions {
  const flags = parseFlags(args);
  const id = (flags.id ?? flags._ ?? "").trim().toLowerCase();

  if (!id) throw new Error("Missing service id. Usage: npm run new-service -- <id> [flags]");
  if (!/^[a-z0-9][a-z0-9-]*$/.test(id)) {
    throw new Error(`Invalid service id "${id}": use lowercase letters, digits and dashes.`);
  }

  const name = (flags.name ?? id).trim();
  const topics = (flags.topics ?? DEFAULT_TOPICS.join(","))
    .split(",")
    .map((topic) => topic.trim().toLowerCase())
    .filter(Boolean)
    .filter((topic, position, all) => all.indexOf(topic) === position);

  for (const topic of topics) {
    if (!/^[a-z0-9][a-z0-9-]*$/.test(topic)) {
      throw new Error(`Invalid topic id "${topic}": use lowercase letters, digits and dashes.`);
    }
  }

  return {
    id,
    name,
    faName: (flags["fa-name"] ?? name).trim(),
    category: (flags.category ?? "uncategorized").trim(),
    officialUrl: (flags.url ?? "").trim(),
    version: (flags.version ?? "1.0.0").trim(),
    lastVerified: (flags["last-verified"] ?? today).trim(),
    topics,
    tags: (flags.tags ?? "")
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean),
  };
}

export function metaJson(options: NewServiceOptions): string {
  return `${JSON.stringify(
    {
      id: options.id,
      name: options.name,
      faName: options.faName,
      category: options.category,
      version: options.version,
      lastVerified: options.lastVerified,
      officialUrl: options.officialUrl,
      tags: options.tags,
    },
    null,
    2,
  )}\n`;
}

/** Title for a topic: the overview gets the service name, others a readable guess. */
function topicTitle(options: NewServiceOptions, topic: string): string {
  if (topic === "overview") return `${options.name} (Overview)`;
  const words = topic
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
  return `${words} (${options.name})`;
}

/** Frontmatter skeleton for one topic; the body is a TODO for the author. */
export function topicMarkdown(options: NewServiceOptions, topic: string): string {
  const title = topicTitle(options, topic);
  return [
    "---",
    `title: ${title}`,
    `topic: ${topic}`,
    "keywords:",
    `  - ${options.id}`,
    `  - ${topic}`,
    "---",
    "",
    `# ${title}`,
    "",
    "> TODO: خلاصهٔ این تاپیک را از داک رسمی بنویس و هر ادعا را با منبع تطبیق بده.",
    "",
    "## بخش اصلی",
    "",
    "محتوا…",
    "",
    "## منابع رسمی",
    "",
    options.officialUrl ? `- <${options.officialUrl}>` : "- <آدرس داک رسمی را اینجا بگذار>",
    "",
  ].join("\n");
}

/** All files for a new service, in write order. */
export function scaffoldFiles(options: NewServiceOptions): FileToWrite[] {
  return [
    { path: `${options.id}/meta.json`, content: metaJson(options) },
    ...options.topics.map((topic) => ({
      path: `${options.id}/${topic}.md`,
      content: topicMarkdown(options, topic),
    })),
  ];
}
