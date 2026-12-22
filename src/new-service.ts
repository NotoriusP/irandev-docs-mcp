#!/usr/bin/env node
/**
 * Creates the skeleton of a new docs service:
 *
 *   npm run new-service -- <id> [--name X] [--fa-name Y] [--category payment]
 *       [--url https://...] [--version 1.0.0] [--last-verified 2026-12-22]
 *       [--topics overview,errors] [--tags payment,sms]
 *
 * Existing files are never overwritten.
 */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { newServiceOptions, scaffoldFiles } from "./scaffold.js";

function main(): void {
  const docsRoot = resolve(process.env.IRANDEV_DOCS_DIR ?? join(process.cwd(), "docs"));
  const options = newServiceOptions(process.argv.slice(2));
  const files = scaffoldFiles(options);

  const existing = files.filter((file) => existsSync(join(docsRoot, file.path)));
  if (existing.length > 0) {
    console.error(
      `Refusing to overwrite existing files in ${docsRoot}:\n${existing
        .map((file) => `- ${file.path}`)
        .join("\n")}`,
    );
    process.exitCode = 1;
    return;
  }

  for (const file of files) {
    const target = join(docsRoot, file.path);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, file.content, "utf8");
    console.log(`created ${file.path}`);
  }

  console.log(
    `\nNext: fill the topics from the official docs, then npm run typecheck && npm test`,
  );
}

// Only run when executed as a script (not when imported by tests).
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    main();
  } catch (error) {
    console.error(`new-service: ${(error as Error).message}`);
    process.exitCode = 1;
  }
}
