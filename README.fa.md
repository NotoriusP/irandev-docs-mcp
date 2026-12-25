<p align="center">
  <img src="assets/banner-fa.png" alt="irandev-docs-mcp — سرور MCP آفلاین برای مستندات سرویس‌های ایرانی" width="100%" />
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

سرور MCP محلی و آفلاین برای مستندات سرویس‌های توسعه‌دهندگان ایرانی؛ مثل Context7، اما برای
APIهای ایرانی و کاملاً روی سیستم خودت.

عامل‌های هوش مصنوعی برای سرویس‌های ایرانی زیاد پیش می‌آید که نام endpoint، پارامتر یا کد خطا را
از خودشان بسازند: مستندات پراکنده است، بخشی فارسی است و در دادهٔ آموزشی مدل‌ها هم کم پیدا می‌شود.
`irandev-docs-mcp` این مشکل را با سرو کردن یک کاتالوگ محلی و منظم روی
[Model Context Protocol](https://modelcontextprotocol.io) حل می‌کند؛ عامل جست‌وجو می‌کند و
صفحهٔ دقیق را می‌خواند، به جای حدس زدن.

- **آفلاین به‌صورت پیش‌فرض** - مستندات داخل همین مخزن هستند و هنگام شروع در حافظه ایندکس می‌شوند.
- **جست‌وجوی فارسی‌آگاه** - شکل‌های مختلف حروف عربی/فارسی، ارقام فارسی، نیم‌فاصله، اعراب و
  فاصله‌های اضافی قبل از امتیازدهی BM25 نرمال می‌شوند.
- **نسخه‌دار و تاریخ‌دار** - هر سرویس نسخه و تاریخ `lastVerified` دارد.
- **بدون وابستگی نیتیو** - TypeScript خالص؛ روی ویندوز هم بدون C++ build tools کار می‌کند.
- **فقط‌خواندنی و بدون کلید** - نه کلید API، نه درخواست بیرونی؛ سرور فقط فایل‌های markdown محلی
  را می‌خواند.

## سرویس‌های پشتیبانی‌شده

کاتالوگ همراه پروژه ۳۶ سرویس و ۱۶۶ تاپیک دارد (سرویس‌های API و راهنماها):

| سرویس                | دسته    | نسخه                  | تاپیک‌ها                                                                  |
| -------------------- | ------- | --------------------- | ------------------------------------------------------------------------- |
| ZarinPal (زرین‌پال)   | payment | 4.0                   | `overview`، `payment-request`، `verify-and-inquiry`، `sandbox`، `errors`   |
| Zibal (زیبال)         | payment | 1.0.0                 | `overview`، `payment-request`، `verify-and-inquiry`، `errors`             |
| Kavenegar (کاوه‌نگار) | sms     | REST API v1           | `auth-and-overview`، `send-sms`، `verify-lookup`، `errors`                |
| ArvanCloud (آروان‌کلود) | cloud | CDN API 4.185.1       | `overview`، `cdn-and-dns`، `object-storage`، `errors`                     |
| Liara (لیارا)         | cloud   | API v1                | `overview`، `apps-and-databases`، `object-storage`، `ai`، `errors`              |
| Neshan (نشان)         | maps    | API v4/v5             | `overview`، `geocoding-and-search`، `routing`، `errors`                   |
| Map.ir (مپ)           | maps    | API v1                | `overview`، `reverse-geocoding`، `search`، `routing`، `distance-matrix`، `errors` |
| Balad (بلد)           | maps    | Search v5 / Reverse v1 | `overview`، `search`، `geocoding`، `reverse-geocoding`، `errors`         |
| AvalAI (اول‌ای‌آی)     | ai      | OpenAI-compatible v1  | `overview`، `chat-and-responses`، `models-and-providers`، `errors`       |
| ParsPack (پارس‌پک)    | cloud   | Cloud Server API v1   | `overview`، `cloud-server`، `paas`، `object-storage`، `errors`           |
| GapGPT (گپ‌جی‌پی‌تی)   | ai      | OpenAI-compatible v1  | `overview`، `chat-completions`، `models-and-media`، `errors`             |
| IDPay (آیدی‌پی)       | payment | API v1.1              | `overview`، `payment-request`، `verify-and-inquiry`، `errors`            |
| PayPing (پی‌پینگ)     | payment | API v3                | `overview`، `payment-request`، `verify-and-inquiry`، `errors`            |
| Myket (مایکت)         | app-store | Billing Client 2.3 / Partner API | `overview`، `iab-android`، `server-validation`، `publish-release`، `errors` |
| Cafe Bazaar (کافه‌بازار) | app-store | IAB v3 / Poolakey + Pishkhan API | `overview`، `iab-poolakey`، `server-validation`، `pishkhan-api`، `comments-and-login`، `errors` |
| Jibit (جیبیت)          | payment | PPG v3               | `overview`، `payment-request`، `verify-and-inquiry`، `cobank`، `errors` |
| Vandar (وندار)         | payment | IPG v3               | `overview`، `payment-request`، `verify-and-inquiry`، `settlement-and-services`، `errors` |
| Vira (ویرا)            | ai      | API Market (Swagger) | `overview`، `speech`، `chatbot-and-vision`، `errors` |
| Melipayamak (ملی پیامک) | sms    | Console REST API     | `overview`، `send-sms`، `pattern`، `errors` |
| Finnotech (فینوتک)     | banking | API v2               | `overview`، `auth-and-token`، `inquiry-services`، `errors` |
| Nobitex (نوبیتکس)      | crypto  | API v2/v3            | `overview`، `auth-and-keys`، `market-data`، `spot-orders`، `errors` |
| Wallex (والکس)         | crypto  | API v1               | `overview`، `market-data`، `wallet`، `spot-orders`، `errors` |
| Ramzinex (رمزینکس)     | crypto  | Exchange API v1.0    | `overview`، `market-data`، `auth-and-keys`، `errors` |
| Bitpin (بیت‌پین)       | crypto  | API v1               | `overview`، `market-data`، `auth-and-tokens`، `errors` |
| SMS.ir (اس‌ام‌اس دات آی‌آر) | sms | REST API v1        | `overview`، `send-sms`، `verify-and-pattern`، `reports-and-inbound`، `errors` |
| Ghasedak (قاصدک)       | sms     | REST API v1          | `overview`، `send-sms`، `otp-and-pattern`، `reports-and-inbound`، `errors` |
| Faraz SMS (فراز اس‌ام‌اس) | sms    | REST API v1          | `overview`، `send-sms`، `otp-and-pattern`، `reports-and-inbound`، `errors` |
| IPPanel (آی‌پی‌پنل)    | sms     | Edge API v1          | `overview`، `send-sms`، `pattern-and-otp`، `reports`، `errors` |
| NextPay (نکست پی)      | payment | Direct Gateway v1    | `overview`، `payment-request`، `verify-and-inquiry`، `refund`، `errors` |
| Bale (بله)             | messaging | Bot API (Telegram-compatible) | `overview`، `updates-and-webhook`، `send-message`، `errors` |
| Rubika (روبیکا)        | messaging | Bot API v3         | `overview`، `send-message`، `updates-and-webhook`، `files-and-commands`، `errors` |
| Guides (راهنمای مشترک) | guide     | 1.0.0              | `currency-units`، `jalali-dates`، `verify-vs-settle`، `idempotency`، `webhook-signatures`، `gateway-migration` |
| Telegram (تلگرام)      | messaging | Bot API (2026)     | `overview`، `send-message`، `updates-and-webhook`، `errors`             |
| Soroush Plus (سروش‌پلاس) | messaging | Bot API (2026)   | `overview`، `bot-methods`، `webhook`، `errors`                          |
| Eitaa (ایتا)           | messaging | Mini App SDK v1.6  | `overview`، `webapp-sdk`، `authorization`، `errors`                     |
| Divar (دیوار)          | marketplace | Kenar API v1/v2  | `overview`، `api-keys`، `oauth`، `events`، `errors`                     |

هر پوشهٔ سرویس یک `meta.json` دارد با شناسه، نام انگلیسی/فارسی، دسته، نسخه، تاریخ
`lastVerified`، آدرس مستندات رسمی و تگ‌ها؛ به‌علاوه یک فایل markdown برای هر تاپیک.

## ابزارهای MCP

| ابزار           | ورودی                         | کاربرد                                                                                                                              |
| --------------- | ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `list_services` | `category?`                   | لیست همهٔ سرویس‌ها با متادیتا و شناسهٔ تاپیک‌ها. فیلتر اختیاری مثل `payment`، `sms`، `cloud`، `maps`، `ai`، `app-store`، `banking`، `crypto` یا `messaging`.                          |
| `search_docs`   | `query`، `service?`، `topic?`، `limit?`  | جست‌وجوی BM25 روی متن نرمال‌شده، سرتیترها و کلیدواژه‌ها. `limit` بین ۱ تا ۲۰ (پیش‌فرض ۵)؛ `service` نتایج را به یک سرویس و `topic` به یک تاپیک (مثلاً `errors`) محدود می‌کند. |
| `get_doc`       | `service`، `topic`            | متن کامل markdown یک تاپیک، همراه با سرصفحهٔ نسخه و تازگی. شناسهٔ نامعتبر خطایی با لیست گزینه‌های معتبر برمی‌گرداند.                    |
| `compare_docs`  | `services`، `topic?`، `query?`، `includeContent?` | مقایسهٔ کنار همِ یک تاپیک مشترک (یا بهترین تاپیک هر سرویس مطابق `query`) در حداکثر ۸ سرویس: متادیتا، بخش‌ها، endpointها و لینک‌ها؛ سرویس یا تاپیک ناموجود صریح گزارش می‌شود. |

هر چهار ابزار فقط‌خواندنی هستند و annotationهای MCP (`readOnlyHint`، `idempotentHint`) دارند. علاوه بر متن JSON، خروجی ساختاریافته هم برمی‌گردانند تا کلاینت‌های دارای پشتیبانی output schema نتیجهٔ تایپ‌دار بگیرند.

### هشدار کهنگی

هر سرویس `lastVerified` دارد. وقتی این تاریخ از آستانه قدیمی‌تر شود (پیش‌فرض ۹۰ روز)، `get_doc` هشدار را به سرصفحهٔ سند اضافه می‌کند و خروجی ساختاریافته `ageDays`/`stale` را می‌آورد؛ `search_docs` هم هر نتیجه را با `lastVerified`/`stale` علامت می‌زند و اگر چیزی کهنه باشد یادداشت اضافه می‌کند. آستانه با `IRANDEV_STALE_DAYS` (به روز) قابل تغییر است.

### منابع MCP

مستندات به‌صورت resource هم در دسترس هستند تا کلاینت بتواند بدون فراخوانی ابزار آن‌ها را ببیند یا ضمیمه کند:

| منبع | URI | محتوا |
| --- | --- | --- |
| کاتالوگ سرویس‌ها | `irandev://services` | لیست JSON سرویس‌ها، دسته‌ها و شناسهٔ تاپیک‌ها |
| تاپیک مستندات | `irandev://docs/{service}/{topic}` | متن کامل markdown یک تاپیک |
| جست‌وجوی کد خطا | `irandev://errors/{code}` | همهٔ سرویس‌هایی که کد را مستند کرده‌اند (`-50`، `101`، `412`…) همراه با خط منطبق؛ متغیر `code` از کدهای شناخته‌شده تکمیل می‌شود |

نتیجهٔ `search_docs` برای هر هیت، URI منبع را هم برمی‌گرداند و قالب تاپیک از تکمیل خودکار `service` و `topic` پشتیبانی می‌کند. سرور هنگام handshake هم یک راهنمای کوتاه مصرف می‌فرستد.

### پرامپت‌های MCP

سه قالب پرامپت آماده هم ثبت شده‌اند که کلاینت می‌تواند به‌عنوان اسلش-کامند نشان دهد. هر کدام دو آرگومان اختیاری `service` و `task` می‌گیرد و همان مسیر `list_services → search_docs → get_doc` را با تاپیک‌هایی که برای آن کار مهم‌اند ترکیب می‌کند:

| پرامپت | برای |
| --- | --- |
| `integrate-payment-gateway` | ساخت پرداخت، ریدایرکت، callback، verify سمت سرور و همهٔ کدهای خطا |
| `send-otp` | ارسال و بررسی کد یک‌بارمصرف با قالب پیامک، انقضا، محدودیت تلاش و خطاها |
| `verify-webhook` | اعتبارسنجی callback/وب‌هوک (امضا یا توکن)، idempotency و لاگ امن |

آرگومان `service` از تکمیل خودکار کاتالوگ پشتیبانی می‌کند. متن پرامپت عمداً هیچ endpoint ای را از پیش نمی‌نویسد؛ همیشه از مستندات همین کاتالوگ خوانده می‌شود تا کهنه نشود.

## پیش‌نیازها

- Node.js نسخهٔ ۲۰ یا جدیدتر
- بدون کلید API و بدون دسترسی به شبکه

## نصب

سرور از طریق stdio با MCP صحبت می‌کند، پس آن را داخل کلاینت MCP خودت ثبت می‌کنی. پکیج منتشرشده
با این فرمان اجرا می‌شود:

```bash
npx -y irandev-docs-mcp
```

### OpenCode

در `opencode.json` پروژه یا به‌صورت سراسری در `~/.config/opencode/opencode.jsonc` اضافه کن:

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

در OpenCode نسخهٔ ۲، سرورهای MCP زیر `mcp.servers` قرار می‌گیرند. بلوک `timeout` اختیاری است.

### Claude Desktop

فایل `claude_desktop_config.json` را ویرایش کن (ویندوز:
`%APPDATA%\Claude\claude_desktop_config.json`، مک:
`~/Library/Application Support/Claude/claude_desktop_config.json`):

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

بعد از ذخیره، Claude Desktop را دوباره باز کن.

### Cursor

فایل `.cursor/mcp.json` در پروژه، یا `~/.cursor/mcp.json` برای همهٔ پروژه‌ها:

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

یک فایل `.mcp.json` در ریشهٔ workspace بساز (قالب قابل‌حمل `mcpServers`):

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

می‌توانی از Command Palette هم **MCP: Add Server** را اجرا کنی و فرمان را همان‌جا وارد کنی.

### Cline

تنظیمات MCP کلاین را باز کن (`cline_mcp_settings.json`) و این را اضافه کن:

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

### نکتهٔ ویندوز

اگر کلاینت نتوانست `npx` را اجرا کند (مثلاً خطای `spawn npx ENOENT`)، آن را با `cmd` wrap کن:

```json
{
  "command": "cmd",
  "args": ["/c", "npx", "-y", "irandev-docs-mcp"]
}
```

برای آرایهٔ `command` در OpenCode از `["cmd", "/c", "npx", "-y", "irandev-docs-mcp"]` استفاده کن.

### مسیر دلخواه برای مستندات

به‌صورت پیش‌فرض سرور پوشهٔ `docs/` کنار entry point بیلدشده را می‌خواند. با فلگ خط فرمان یا
متغیر محیطی می‌توانی آن را عوض کنی:

```bash
npx -y irandev-docs-mcp --docs ./docs
# یا
IRANDEV_DOCS_DIR=./docs npx -y irandev-docs-mcp
```

ترتیب اولویت: `--docs <path>`، سپس `IRANDEV_DOCS_DIR`، سپس `docs/` همراه پکیج و در آخر
`./docs` در پوشهٔ جاری.

## نمونهٔ پرامپت

> با ابزارهای irandev-docs endpoint مربوط به verify زرین‌پال را پیدا کن. بعد یک تابع TypeScript
> بنویس که پرداخت را تأیید کند، هم `code=100` و هم `code=101` را مدیریت کند و کدهای خطای
> مستندشده را نشان بده.

عامل `search_docs` (یا `list_services` و `get_doc`) را صدا می‌زند و از مستندات محلی جواب
می‌دهد، نه از حدس.

## توسعه

```bash
npm install
npm run build
npm test
```

اسکریپت‌های موجود:

```bash
npm run dev        # اجرا از سورس با tsx
npm run typecheck  # بررسی strict TypeScript (src + tests)
npm run build      # ساخت dist/
npm test           # اجرای vitest
npm run test:watch # vitest در حالت watch
npm start          # اجرای سرور بیلدشده
npm run new-service -- <id> # ساخت اسکلت docs/<id>/ (پایین را ببین)
npm run validate-docs      # بررسی ساختار meta.json و frontmatter (در CI اجرا می‌شود)
```

### افزودن سرویس جدید

`new-service` فایل `docs/<id>/meta.json` و برای هر مقدار `--topics` (پیش‌فرض `overview,errors`) یک تاپیک markdown می‌سازد و هرگز فایل موجود را بازنویسی نمی‌کند:

```bash
npm run new-service -- acme --name "Acme Pay" --fa-name "آکمه" --category payment \
  --url https://docs.acme.ir --topics overview,errors,payment-request
```

بعد هر تاپیک را از داک رسمی پر کن، `lastVerified` را به‌روز کن و `npm run typecheck && npm test` بزن.

اجرای سرور بیلدشده روی پوشهٔ دلخواه مستندات:

```bash
node dist/index.js --docs ./docs
```

## ساختار پروژه

```text
src/     سرور MCP، ابزارها، جست‌وجوی BM25، لودر مستندات، پارس فلگ خط فرمان
docs/    مستندات همراه پکیج (meta.json + تاپیک‌های markdown)
tests/   تست‌های vitest و fixtureها
assets/  تصاویر بنر و لوگو
dist/    خروجی بیلد (تولیدشده)
```

## مشارکت

1. پوشهٔ یک سرویس را زیر `docs/<service-id>/` اضافه یا به‌روز کن؛ با `meta.json` و تاپیک‌های
   markdown که با frontmatter (`title`، `topic`، `keywords`) شروع می‌شوند.
2. هر endpoint، پارامتر و کد خطا را با مستندات رسمی تطبیق بده و `version` و `lastVerified` را
   به‌روز کن.
3. اگر جست‌وجو، لود مستندات یا handlerها را تغییر دادی، تست اضافه یا به‌روز کن.
4. `npm run typecheck`، `npm run build` و `npm test` را اجرا کن.
5. pull request بفرست و لینک منابع رسمی را هم بنویس.

برای هر تاپیک یک فایل نگه دار و صفحه‌های طولانی را با سرتیتر `##` تقسیم کن؛ هر بخش `##` یک
چانک جست‌وجو می‌شود.

## لایسنس

MIT
