---
title: خطاهای رایج Bot API (Errors)
topic: errors
keywords:
  - خطا
  - error
  - error_code
  - 401
  - 403
  - 409
  - 429
  - webhook
---

# خطاهای رایج Bot API

پاسخ خطا همیشه `ok: false` با `error_code` و `description` است؛ بعضی خطاها `parameters` هم دارند.

## جدول خطاها

| کد | پیام رایج | معنی و راه‌حل |
| --- | --- | --- |
| `400` | `Bad Request: can't parse entities` | متن HTML/MarkdownV2 معتبر نیست؛ کاراکترهای ویژه را escape کن یا `parse_mode` را بردار. |
| `400` | `Bad Request: chat not found` | `chat_id` غلط است یا ربات به آن چت دسترسی ندارد. |
| `400` | `Bad Request: message is too long` | متن بیش از ۴۰۹۶ کاراکتر است؛ پیام را بشکن. |
| `401` | `Unauthorized` | توکن غلط یا باطل‌شده است؛ توکن را از BotFather دوباره بگیر. |
| `403` | `Forbidden: bot was blocked by the user` | کاربر ربات را بلاک کرده؛ ارسال بیشتر بی‌فایده است. |
| `403` | `Forbidden: bot can't initiate conversation with a user` | کاربر هنوز `/start` نزده؛ ربات نمی‌تواند اول شروع کند. |
| `404` | `Not Found` | نام متد غلط است (مثلاً `sendmessagee`). |
| `409` | `Conflict: terminated by other getUpdates request` | دو نمونه از ربات همزمان polling می‌کنند؛ فقط یکی باید باشد. |
| `409` | `Conflict: can't use getUpdates method while webhook is active` | اول `deleteWebhook` بزن یا از webhook استفاده کن. |
| `429` | `Too Many Requests: retry after N` | rate limit؛ `parameters.retry_after` ثانیه صبر کن و backoff کن. |

## نکته‌ها

- `error_code` ممکن است در آینده تغییر کند؛ منطق برنامه را روی `description` یا `parameters` بگذار، نه فقط عدد.
- در چت گروهی، `migrate_to_chat_id` در `parameters` می‌آید وقتی گروه به سوپرگروه ارتقا یافته؛ آن شناسه را جایگزین کن.
- خطای webhook را از `getWebhookInfo.last_error_message` ببین.
- توکن را در لاگ خطا هم ننویس؛ پیام‌های خطای خودت را sanitize کن.

## منابع رسمی

- <https://core.telegram.org/bots/api#making-requests>
