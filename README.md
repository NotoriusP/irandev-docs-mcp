<p align="center">
  <img src="assets/banner.png" alt="irandev-docs-mcp — Offline-First MCP Server for Iranian Developer APIs" width="100%" />
</p>

<p align="center">
  <a href="https://github.com/NotoriusP/irandev-docs-mcp/releases"><img src="https://img.shields.io/github/v/release/NotoriusP/irandev-docs-mcp" alt="GitHub Release" /></a>
  <a href="https://github.com/NotoriusP/irandev-docs-mcp/actions/workflows/ci.yml"><img src="https://github.com/NotoriusP/irandev-docs-mcp/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT License" /></a>
  <img src="https://img.shields.io/badge/node-%3E%3D20-brightgreen" alt="Node.js >= 20" />
  <img src="https://img.shields.io/badge/MCP-stdio-7c3aed" alt="MCP stdio" />
  <img src="https://img.shields.io/badge/mode-100%25%20offline-0f766e" alt="100% Offline" />
</p>

# irandev-docs-mcp

**[English](README.md) | [فارسی](README.fa.md)**

Local-first, offline MCP server that gives AI coding agents accurate, versioned documentation for
Iranian developer services. Think Context7, but for Iranian APIs, and running entirely on your
machine.

AI coding agents often invent endpoint names, parameters and error codes for Iranian services:
the documentation is scattered, partly in Persian, and rarely present in training data.
`irandev-docs-mcp` fixes that by serving a curated local catalog over the
[Model Context Protocol](https://modelcontextprotocol.io). The agent searches the docs and reads
the exact page instead of guessing.

- **Offline by default** - docs live in this repository and are indexed in memory at startup.
- **Persian-aware search** - Arabic/Persian letter variants, Persian digits, ZWNJ, diacritics and
  whitespace are normalized before BM25 scoring.
- **Versioned and dated** - every service declares a version and a `lastVerified` date.
- **Zero native dependencies** - pure TypeScript, works on Windows without C++ build tools.
- **Read-only and keyless** - no API keys, no outbound requests; the server only reads local
  markdown files.

## Supported services

The bundled catalog contains 36 services and 166 topics (API services plus cross-service guides):

| Service            | Category | Version               | Topics                                                                   |
| ------------------ | -------- | --------------------- | ------------------------------------------------------------------------ |
| ZarinPal (زرین‌پال) | payment  | 4.0                   | `overview`, `payment-request`, `verify-and-inquiry`, `sandbox`, `errors`  |
| Zibal (زیبال)       | payment  | 1.0.0                 | `overview`, `payment-request`, `verify-and-inquiry`, `errors`            |
| Kavenegar (کاوه‌نگار) | sms     | REST API v1           | `auth-and-overview`, `send-sms`, `verify-lookup`, `errors`               |
| ArvanCloud (آروان‌کلود) | cloud | CDN API 4.185.1       | `overview`, `cdn-and-dns`, `object-storage`, `errors`                    |
| Liara (لیارا)       | cloud    | API v1                | `overview`, `apps-and-databases`, `object-storage`, `ai`, `errors`       |
| Neshan (نشان)       | maps     | API v4/v5             | `overview`, `geocoding-and-search`, `routing`, `errors`                  |
| Map.ir (مپ)         | maps     | API v1                | `overview`, `reverse-geocoding`, `search`, `routing`, `distance-matrix`, `errors` |
| Balad (بلد)         | maps     | Search v5 / Reverse v1 | `overview`, `search`, `geocoding`, `reverse-geocoding`, `errors`        |
| AvalAI (اول‌ای‌آی)   | ai       | OpenAI-compatible v1  | `overview`, `chat-and-responses`, `models-and-providers`, `errors`      |
| ParsPack (پارس‌پک)  | cloud    | Cloud Server API v1   | `overview`, `cloud-server`, `paas`, `object-storage`, `errors`           |
| GapGPT (گپ‌جی‌پی‌تی) | ai       | OpenAI-compatible v1  | `overview`, `chat-completions`, `models-and-media`, `errors`             |
| IDPay (آیدی‌پی)     | payment  | API v1.1              | `overview`, `payment-request`, `verify-and-inquiry`, `errors`            |
| PayPing (پی‌پینگ)   | payment  | API v3                | `overview`, `payment-request`, `verify-and-inquiry`, `errors`            |
| Myket (مایکت)       | app-store | Billing Client 2.3 / Partner API | `overview`, `iab-android`, `server-validation`, `publish-release`, `errors` |
| Cafe Bazaar (کافه‌بازار) | app-store | IAB v3 / Poolakey + Pishkhan API | `overview`, `iab-poolakey`, `server-validation`, `pishkhan-api`, `comments-and-login`, `errors` |
| Jibit (جیبیت)       | payment  | PPG v3                | `overview`, `payment-request`, `verify-and-inquiry`, `cobank`, `errors`  |
| Vandar (وندار)      | payment  | IPG v3                | `overview`, `payment-request`, `verify-and-inquiry`, `settlement-and-services`, `errors` |
| Vira (ویرا)         | ai       | API Market (Swagger)  | `overview`, `speech`, `chatbot-and-vision`, `errors`                     |
| Melipayamak (ملی پیامک) | sms   | Console REST API      | `overview`, `send-sms`, `pattern`, `errors`                              |
| Finnotech (فینوتک)  | banking  | API v2                | `overview`, `auth-and-token`, `inquiry-services`, `errors`               |
| Nobitex (نوبیتکس)   | crypto   | API v2/v3             | `overview`, `auth-and-keys`, `market-data`, `spot-orders`, `errors`      |
| Wallex (والکس)      | crypto   | API v1                | `overview`, `market-data`, `wallet`, `spot-orders`, `errors`             |
| Ramzinex (رمزینکس)  | crypto   | Exchange API v1.0     | `overview`, `market-data`, `auth-and-keys`, `errors`                     |
| Bitpin (بیت‌پین)    | crypto   | API v1                | `overview`, `market-data`, `auth-and-tokens`, `errors`                   |
| SMS.ir (اس‌ام‌اس دات آی‌آر) | sms | REST API v1        | `overview`, `send-sms`, `verify-and-pattern`, `reports-and-inbound`, `errors` |
| Ghasedak (قاصدک)    | sms      | REST API v1           | `overview`, `send-sms`, `otp-and-pattern`, `reports-and-inbound`, `errors` |
| Faraz SMS (فراز اس‌ام‌اس) | sms | REST API v1        | `overview`, `send-sms`, `otp-and-pattern`, `reports-and-inbound`, `errors` |
| IPPanel (آی‌پی‌پنل) | sms      | Edge API v1           | `overview`, `send-sms`, `pattern-and-otp`, `reports`, `errors`           |
| NextPay (نکست پی)   | payment  | Direct Gateway v1     | `overview`, `payment-request`, `verify-and-inquiry`, `refund`, `errors`   |
| Bale (بله)          | messaging | Bot API (Telegram-compatible) | `overview`, `updates-and-webhook`, `send-message`, `errors`     |
| Rubika (روبیکا)     | messaging | Bot API v3            | `overview`, `send-message`, `updates-and-webhook`, `files-and-commands`, `errors` |
| Guides (راهنمای مشترک) | guide | 1.0.0              | `currency-units`, `jalali-dates`, `verify-vs-settle`, `idempotency`, `webhook-signatures`, `gateway-migration` |
| Telegram (تلگرام)   | messaging | Bot API (2026)     | `overview`, `send-message`, `updates-and-webhook`, `errors`              |
| Soroush Plus (سروش‌پلاس) | messaging | Bot API (2026) | `overview`, `bot-methods`, `webhook`, `errors`                           |
| Eitaa (ایتا)        | messaging | Mini App SDK v1.6  | `overview`, `webapp-sdk`, `authorization`, `errors`                      |
| Divar (دیوار)       | marketplace | Kenar API v1/v2  | `overview`, `api-keys`, `oauth`, `events`, `errors`                      |

Each service folder has a `meta.json` with its id, English/Persian name, category, version,
`lastVerified` date, official URL and tags, plus one markdown file per topic.

## MCP tools

| Tool            | Input                        | What it does                                                                                                                        |
| --------------- | ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `list_services` | `category?`                  | Lists every service with metadata and topic ids. Optional filter such as `payment`, `sms`, `cloud`, `maps`, `ai`, `app-store`, `banking`, `crypto` or `messaging`.                  |
| `search_docs`   | `query`, `service?`, `topic?`, `limit?` | BM25 search over normalized text, headings and keywords. `limit` is 1-20 (default 5); `service` restricts results to one service id and `topic` to one topic id (e.g. `errors`). |
| `get_doc`       | `service`, `topic`           | Returns the full markdown of one topic with a version/freshness header. Unknown ids return an error listing valid services/topics.  || `compare_docs`  | `services`, `topic?`, `query?`, `includeContent?` | Side-by-side comparison of the same topic (or the best topic per service for `query`) across up to 8 services: metadata, sections, endpoints and links; missing services/topics are reported. |

All four tools are read-only and declare MCP annotations (`readOnlyHint`, `idempotentHint`). They also return structured content alongside the JSON text, so clients with output-schema support get typed results.

### Freshness warnings

Every service declares `lastVerified`. When that date is older than a threshold (90 days by default), `get_doc` adds a warning to the document header and the structured result carries `ageDays`/`stale`; `search_docs` marks each result with `lastVerified`/`stale` and adds a note when any hit is stale. Change the threshold with `IRANDEV_STALE_DAYS` (in days).

### MCP resources

The documentation is also exposed as resources, so clients can browse or attach it without a tool call:

| Resource | URI | Content |
| --- | --- | --- |
| Service catalog | `irandev://services` | JSON list of services, categories and topic ids |
| Documentation topic | `irandev://docs/{service}/{topic}` | Full markdown of one topic |
| Error code lookup | `irandev://errors/{code}` | Every service that documents the code (`-50`, `101`, `412` …), with the matching line; the `code` variable completes from known codes |

`search_docs` results include the resource URI for each hit, and the topic template supports argument completion for `service` and `topic`. The server also sends short usage instructions during the MCP handshake.

### MCP prompts

Three reusable prompt templates are registered, so clients can offer them as slash commands. Each takes the optional arguments `service` and `task`, and combines the `list_services → search_docs → get_doc` workflow with the topics that matter for the job:

| Prompt | For |
| --- | --- |
| `integrate-payment-gateway` | Creating a payment, redirect, callback, server-side verify and every documented error code |
| `send-otp` | Sending and checking a one-time code: provider template, expiry, retry limits, errors |
| `verify-webhook` | Validating a callback/webhook (signature or token), idempotency and safe logging |

The `service` argument supports catalog autocompletion. The prompt text deliberately never hardcodes an endpoint: it always comes from this catalog's docs, so it cannot go stale.

## Requirements

- Node.js 20 or newer
- No API key and no network access

## Installation

The server speaks MCP over stdio, so you register it inside your MCP client. The published
package runs with:

```bash
npx -y irandev-docs-mcp
```

### OpenCode

Add it to `opencode.json` in your project or to `~/.config/opencode/opencode.jsonc` globally:

```json
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "servers": {
      "irandev-docs": {
        "type": "local",
        "command": ["npx", "-y", "irandev-docs-mcp"],
        "timeout": { "startup": 60000 }
      }
    }
  }
}
```

OpenCode V2 nests MCP servers under `mcp.servers`. The `timeout` block is optional.

### Claude Desktop

Edit `claude_desktop_config.json` (on Windows: `%APPDATA%\Claude\claude_desktop_config.json`,
on macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "irandev-docs": {
      "command": "npx",
      "args": ["-y", "irandev-docs-mcp"]
    }
  }
}
```

Restart Claude Desktop after saving the file.

### Cursor

Edit `.cursor/mcp.json` in the project, or `~/.cursor/mcp.json` for every project:

```json
{
  "mcpServers": {
    "irandev-docs": {
      "command": "npx",
      "args": ["-y", "irandev-docs-mcp"]
    }
  }
}
```

### VS Code

Create `.mcp.json` at the workspace root (portable `mcpServers` format):

```json
{
  "mcpServers": {
    "irandev-docs": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "irandev-docs-mcp"]
    }
  }
}
```

You can also run **MCP: Add Server** from the Command Palette and enter the command there.

### Cline

Open Cline's MCP settings (`cline_mcp_settings.json`) and add:

```json
{
  "mcpServers": {
    "irandev-docs": {
      "command": "npx",
      "args": ["-y", "irandev-docs-mcp"],
      "disabled": false,
      "autoApprove": []
    }
  }
}
```

### Windows note

If a client cannot spawn `npx` (for example `spawn npx ENOENT`), wrap it with `cmd`:

```json
{
  "command": "cmd",
  "args": ["/c", "npx", "-y", "irandev-docs-mcp"]
}
```

For OpenCode's `command` array use `["cmd", "/c", "npx", "-y", "irandev-docs-mcp"]`.

### Custom docs location

By default the server reads the `docs/` folder bundled next to the built entry point. Override it
with a CLI flag or an environment variable:

```bash
npx -y irandev-docs-mcp --docs ./docs
# or
IRANDEV_DOCS_DIR=./docs npx -y irandev-docs-mcp
```

Resolution order: `--docs <path>`, `IRANDEV_DOCS_DIR`, the bundled `docs/`, then `./docs` in the
current working directory.

## Example prompt

> Use the irandev-docs tools to find ZarinPal's verify endpoint. Then write a TypeScript function
> that verifies a payment, handles both `code=100` and `code=101`, and lists the documented error
> codes.

The agent calls `search_docs` (or `list_services` + `get_doc`) and answers from the local docs
instead of guessing.

## Development

```bash
npm install
npm run build
npm test
```

Available scripts:

```bash
npm run dev        # run from source with tsx
npm run typecheck  # strict TypeScript check (src + tests)
npm run build      # emit dist/
npm test           # vitest run
npm run test:watch # vitest in watch mode
npm start          # run the built server
npm run new-service -- <id> # scaffold docs/<id>/ (see below)
npm run validate-docs      # check meta.json/frontmatter structure (runs in CI)
```

### Adding a service

`new-service` writes `docs/<id>/meta.json` and one markdown topic per `--topics` value (default `overview,errors`), and refuses to overwrite existing files:

```bash
npm run new-service -- acme --name "Acme Pay" --fa-name "آکمه" --category payment \
  --url https://docs.acme.ir --topics overview,errors,payment-request
```

Then fill each topic from the official docs, set `lastVerified`, and run `npm run typecheck && npm test`.

Run the built server against a custom docs folder:

```bash
node dist/index.js --docs ./docs
```

## Project layout

```text
src/     MCP server, tools, BM25 search, docs loader, CLI flag parsing
docs/    bundled service documentation (meta.json + markdown topics)
tests/   vitest suites and fixtures
assets/  banner and logo images
dist/    build output (generated)
```

## Contributing

1. Add or update a service folder under `docs/<service-id>/` with a `meta.json` and markdown topics
   that start with YAML frontmatter (`title`, `topic`, `keywords`).
2. Verify every endpoint, parameter and error code against the official documentation, and update
   `version` and `lastVerified`.
3. Add or update tests when you change search, docs loading or handlers.
4. Run `npm run typecheck`, `npm run build` and `npm test`.
5. Open a pull request and include the official source links you used.

Keep one topic per file and split long pages with `##` headings: every `##` section becomes a
search chunk.

## License

MIT
