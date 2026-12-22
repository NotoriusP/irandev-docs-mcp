/**
 * Structural validation of the docs catalog: what `npm run validate-docs`
 * (and CI) checks on every service folder.
 */
import { readFileSync } from "node:fs";
import { parseFrontmatter, type DocsCatalog } from "./docs.js";

export interface DocsProblem {
  /** Where the problem is: `svc/meta.json` or `svc/topic.md`. */
  location: string;
  message: string;
}

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const SERVICE_ID = /^[a-z0-9][a-z0-9-]*$/;

const ALLOWED_META = new Set([
  "id",
  "name",
  "faName",
  "category",
  "version",
  "lastVerified",
  "officialUrl",
  "tags",
  "appliesTo",
]);
const REQUIRED_META = ["id", "name", "category", "version", "lastVerified"] as const;

/** Validates one already-loaded catalog; returns every problem found. */
export function validateCatalog(catalog: DocsCatalog): DocsProblem[] {
  const problems: DocsProblem[] = [];
  const serviceIds = catalog.services.map((service) => service.meta.id);
  const push = (location: string, message: string): void => {
    problems.push({ location, message });
  };

  for (const service of catalog.services) {
    const { meta, topics } = service;
    const metaFile = `${meta.id}/meta.json`;

    for (const key of REQUIRED_META) {
      // The loader fills some fields with defaults ("unknown", "0.0.0", ...);
      // those still count as missing.
      const value = meta[key];
      if (!value || value === "0.0.0" || value === "uncategorized") {
        push(metaFile, `missing required field "${key}"`);
      }
    }

    if (!SERVICE_ID.test(meta.id)) {
      push(metaFile, `id "${meta.id}" must be lowercase letters, digits and dashes`);
    }

    if (!DATE.test(meta.lastVerified) || Number.isNaN(Date.parse(meta.lastVerified))) {
      push(metaFile, `lastVerified "${meta.lastVerified}" is not a valid YYYY-MM-DD date`);
    }

    if (meta.officialUrl && !/^https?:\/\//.test(meta.officialUrl)) {
      push(metaFile, `officialUrl "${meta.officialUrl}" must start with http:// or https://`);
    }

    for (const target of meta.appliesTo ?? []) {
      if (!serviceIds.includes(target)) {
        push(metaFile, `appliesTo references unknown service "${target}"`);
      }
    }

    if (service.metaPath) {
      const parsed = JSON.parse(readFileSync(service.metaPath, "utf8").replace(/^\uFEFF/, ""));
      for (const key of Object.keys(parsed as Record<string, unknown>)) {
        if (!ALLOWED_META.has(key)) push(metaFile, `unknown field "${key}"`);
      }
    }

    if (topics.length === 0) push(metaFile, "service has no markdown topics");

    for (const topic of topics) {
      const file = topic.path.replace(/^.*[\\/]/, "");
      const location = `${meta.id}/${file}`;
      const { data } = parseFrontmatter(readFileSync(topic.path, "utf8"));

      if (data.title === undefined) push(location, "frontmatter is missing `title`");
      if (data.topic === undefined) push(location, "frontmatter is missing `topic`");
      if (topic.keywords.length === 0) push(location, "frontmatter is missing `keywords`");

      if (topic.topic !== file.replace(/\.md$/i, "")) {
        push(location, `topic "${topic.topic}" does not match the file name`);
      }
      if (!topic.content.trim()) push(location, "topic body is empty");
    }
  }

  return problems;
}
