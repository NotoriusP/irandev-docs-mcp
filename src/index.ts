#!/usr/bin/env node
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { parseDocsFlag } from "./cli.js";
import { loadDocs } from "./docs.js";
import { createServer } from "./server.js";

/**
 * Docs location, highest priority first:
 * 1. `--docs <path>` CLI flag
 * 2. `IRANDEV_DOCS_DIR` environment variable
 * 3. `docs/` next to the built entry point (the bundled docs)
 * 4. `docs/` in the current working directory
 */
function resolveDocsRoot(): string {
  const fromFlag = parseDocsFlag(process.argv.slice(2));
  if (fromFlag) return resolve(fromFlag);

  const fromEnv = process.env.IRANDEV_DOCS_DIR;
  if (fromEnv) return resolve(fromEnv);

  const bundled = fileURLToPath(new URL("../docs", import.meta.url));
  if (existsSync(bundled)) return bundled;

  return resolve(process.cwd(), "docs");
}

async function main(): Promise<void> {
  const docsRoot = resolveDocsRoot();
  const catalog = loadDocs(docsRoot);
  const server = createServer(catalog);
  const transport = new StdioServerTransport();
  await server.connect(transport);

  // stdout is the MCP protocol channel; diagnostics go to stderr only.
  console.error(
    `irandev-docs-mcp: serving ${catalog.services.length} service(s), ${catalog.chunks.length} chunk(s) from ${docsRoot}`,
  );
}

main().catch((error: unknown) => {
  console.error("irandev-docs-mcp failed to start:", error);
  process.exit(1);
});
