import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { completable } from "@modelcontextprotocol/sdk/server/completable.js";
import { z } from "zod";
import type { DocsCatalog } from "./docs.js";

/**
 * Reusable prompt templates exposed as MCP prompts.
 *
 * Each prompt is a short guide, not a copy of the docs: it points the agent at
 * the right workflow (`list_services` → `search_docs` → `get_doc`) and at the
 * topics that usually matter for the task. The actual endpoints, parameters and
 * error codes always come from the documentation at call time, so a stale
 * prompt can never invent an API.
 */

/**
 * Fresh argument schemas per prompt: `completable()` attaches a
 * non-configurable symbol to the schema object, so the schemas cannot be
 * shared between prompts.
 */
function argsSchema(): { service: z.ZodOptional<z.ZodString>; task: z.ZodOptional<z.ZodString> } {
  return {
    service: z
      .string()
      .optional()
      .describe('Service id, e.g. "zarinpal". Leave empty to let the agent pick one.'),
    task: z
      .string()
      .optional()
      .describe("What the user wants to build or fix, in Persian or English."),
  };
}

interface PromptArgs {
  service?: string;
  task?: string;
}

/** Renders an optional argument, or a neutral fallback line. */
function arg(value: string | undefined, fallback: string): string {
  const trimmed = value?.trim();
  return trimmed ? trimmed : fallback;
}

/** The service hint, resolved against the catalog when it matches. */
function serviceHint(catalog: DocsCatalog, service: string | undefined): string {
  const wanted = service?.trim().toLowerCase();
  if (!wanted) {
    return "No service was chosen. Call `list_services` first and pick the best match for the task.";
  }

  const match = catalog.services.find((item) => item.meta.id.toLowerCase() === wanted);
  if (!match) {
    const ids = catalog.services.map((item) => item.meta.id).join(", ");
    return `Service "${service}" is not in the catalog. Available services: ${ids}. Pick the closest one with \`list_services\`.`;
  }

  return [
    `Service: ${match.meta.id} (${match.meta.faName}, ${match.meta.category}),`,
    `version ${match.meta.version}, last verified ${match.meta.lastVerified}.`,
    match.meta.officialUrl ? `Official docs: ${match.meta.officialUrl}.` : "",
  ]
    .filter(Boolean)
    .join(" ");
}

function workflow(catalog: DocsCatalog, args: PromptArgs): string[] {
  return [
    serviceHint(catalog, args.service),
    "",
    "Task:",
    arg(args.task, "Not specified. Ask the user what they need before writing code."),
    "",
    "Follow this workflow:",
    "1. `search_docs` with the user's own wording (Persian or English), or `list_services` if the service is unclear.",
    "2. `get_doc` for the best topic(s) before writing any code.",
    "3. Answer only from the returned documentation. Never invent endpoints, parameters, headers or error codes.",
    "4. Mention the service version and `lastVerified` date when the answer depends on them.",
  ];
}

const prompts: Array<{
  name: string;
  title: string;
  description: string;
  build: (catalog: DocsCatalog, args: PromptArgs) => string[];
}> = [
  {
    name: "integrate-payment-gateway",
    title: "Integrate a payment gateway",
    description:
      "Plan and write a payment integration (request, redirect, verify, errors) for an Iranian gateway.",
    build: (catalog, args) => [
      ...workflow(catalog, args),
      "",
      "For payments, read at least these topics when they exist: `payment-request`, `verify-and-inquiry`, `errors`.",
      "Cover: creating the payment, redirecting the user, the callback URL, verifying on the server (never trusting the client),",
      "idempotency of verify, and every documented error code with its meaning.",
    ],
  },
  {
    name: "send-otp",
    title: "Send and verify an OTP",
    description: "Plan an OTP flow (pattern/verify templates, rate limits, retries) for an Iranian SMS provider.",
    build: (catalog, args) => [
      ...workflow(catalog, args),
      "",
      "For OTP, read the pattern/verify topic when it exists (`verify-and-pattern`, `pattern-and-otp`, `otp-and-pattern`, `pattern`, `verify-lookup`), plus `errors`.",
      "Cover: sending the code with a provider template, expiry and retry limits, hashing or storing the code server-side,",
      "and the exact error codes the provider returns for an expired or mismatched code.",
    ],
  },
  {
    name: "verify-webhook",
    title: "Verify a webhook or callback",
    description: "Plan a secure webhook/callback handler (signature or token check, idempotency) for a service.",
    build: (catalog, args) => [
      ...workflow(catalog, args),
      "",
      "For callbacks, read the topic that documents the callback or verify step plus `errors`.",
      "Cover: how the service proves the callback is genuine (signature header, shared token or a verify call),",
      "why the client response must never mark a payment as paid, idempotent handling of repeated callbacks,",
      "and what to log without storing secrets.",
    ],
  },
];

/** Registers the prompt templates, with service autocompletion from the catalog. */
export function registerPromptTemplates(server: McpServer, catalog: DocsCatalog): void {
  for (const prompt of prompts) {
    const schema = argsSchema();
    server.registerPrompt(
      prompt.name,
      {
        title: prompt.title,
        description: prompt.description,
        argsSchema: {
          service: completable(schema.service, (value) =>
            catalog.services
              .map((item) => item.meta.id)
              .filter((id) => id.toLowerCase().startsWith((value ?? "").toLowerCase())),
          ),
          task: schema.task,
        },
      },
      (args) => ({
        description: prompt.description,
        messages: [
          {
            role: "user",
            content: { type: "text", text: prompt.build(catalog, args).join("\n") },
          },
        ],
      }),
    );
  }
}

/** Prompt names, in registration order; kept for tests and docs. */
export const PROMPT_NAMES = prompts.map((prompt) => prompt.name);
