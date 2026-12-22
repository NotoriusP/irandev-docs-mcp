#!/usr/bin/env node
/**
 * Validates the docs catalog and exits non-zero on problems (used by CI):
 *
 *   npm run validate-docs            # validates ./docs
 *   npm run validate-docs -- ./docs  # or a given folder
 */
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadDocs } from "./docs.js";
import { validateCatalog } from "./validate.js";

function main(): void {
  const arg = process.argv[2];
  const docsRoot = arg ? resolve(arg) : resolve(process.cwd(), "docs");
  const catalog = loadDocs(docsRoot);
  const problems = validateCatalog(catalog);

  if (problems.length === 0) {
    console.log(
      `docs OK: ${catalog.services.length} service(s), ${catalog.services.reduce(
        (count, service) => count + service.topics.length,
        0,
      )} topic(s) in ${docsRoot}`,
    );
    return;
  }

  for (const problem of problems) console.error(`- ${problem.location}: ${problem.message}`);
  console.error(`\n${problems.length} problem(s) found in ${docsRoot}`);
  process.exitCode = 1;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    main();
  } catch (error) {
    console.error(`validate-docs: ${(error as Error).message}`);
    process.exitCode = 1;
  }
}
