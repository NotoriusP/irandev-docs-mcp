/**
 * Extracts the docs path from CLI arguments.
 * Supports both `--docs <path>` and `--docs=<path>`, and fails fast when the
 * flag is present without a value.
 */
export function parseDocsFlag(args: string[]): string | undefined {
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (arg === undefined) continue;

    if (arg === "--docs") {
      const value = args[index + 1];
      if (!value || value.startsWith("--")) {
        throw new Error("The --docs flag requires a path, e.g. --docs ./docs");
      }
      return value;
    }

    if (arg.startsWith("--docs=")) {
      const value = arg.slice("--docs=".length);
      if (!value) {
        throw new Error("The --docs flag requires a path, e.g. --docs=./docs");
      }
      return value;
    }
  }

  return undefined;
}
