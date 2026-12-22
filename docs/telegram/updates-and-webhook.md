---
title: دریافت آپدیت‌ها و Webhook (getUpdates & setWebhook)
topic: updates-and-webhook
keywords:
  - getUpdates
  - setWebhook
  - webhook
  - long polling
  - update_id
  - secret_token
---

# دریافت آپدیت‌ها و Webhook

دو روش متقابل برای گرفتن آپدیت: `getUpdates` (pull) یا webhook (push). آپدیت‌های خوانده‌نشده حداکثر ۲۴ ساعت روی سرور می‌مانند.

## getUpdates (long polling)

```http
GET https://api.telegram.org/bot<token>/getUpdates?timeout=30&offset=<last_update_id + 1>
```

- `offset`: شناسهٔ اولین آپدیتی که می‌خواهی برگردد؛ معمولاً `آخرین update_id + 1` تا قبلی‌ها تأیید شوند.
- `timeout`: چند ثانیه درخواست باز بماند اگر آپدیتی نباشد (long polling).
- `limit`: حداکثر تعداد (۱ تا ۱۰۰، پیش‌فرض ۱۰۰).
- `allowed_updates`: فقط انواع دلخواه، مثلاً `["message", "callback_query"]`.

جواب یک آرایهٔ `Update` است. هر Update یک `update_id` یکتا دارد؛ آن را ذخیره کن تا پیام‌ها را دوبار پردازش نکنی.

## setWebhook

```http
POST https://api.telegram.org/bot<token>/setWebhook
Content-Type: application/json

{
  "url": "https://example.com/telegram/webhook",
  "secret_token": "my-random-secret",
  "allowed_updates": ["message", "callback_query"],
  "drop_pending_updates": true
}
```

| پارامتر | توضیح |
| --- | --- |
| `url` | آدرس HTTPS؛ رشتهٔ خالی webhook را حذف می‌کند |
| `secret_token` | اختیاری، ۱ تا ۲۵۶ کاراکتر از `A-Z a-z 0-9 _ -`؛ در هر درخواست در هدر `X-Telegram-Bot-Api-Secret-Token` می‌آید |
| `certificate` | گواهی کلید عمومی برای سرور self-signed |
| `max_connections` | ۱ تا ۱۰۰ اتصال همزمان (پیش‌فرض ۴۰) |
| `allowed_updates` | انواع آپدیت‌ها |
| `drop_pending_updates` | آپدیت‌های معلق را دور بریز |

## الزامات سرور webhook

- HTTPS معتبر با زنجیرهٔ گواهی کامل (یا self-signed با آپلود گواهی).
- TLS نسخهٔ ۱٫۲ یا بالاتر.
- پورت‌های مجاز: **۴۴۳، ۸۰، ۸۸، ۸۴۴۳**.
- دامنه‌ای که در `url` می‌دهی باید با CN یا SAN گواهی یکی باشد.
- اگر IP محدود می‌کنی، درخواست‌ها از محدودهٔ `149.154.160.0/20` و `91.108.4.0/22` می‌آیند (ممکن است تغییر کند).

## امنیت و پردازش درست

1. هدر `X-Telegram-Bot-Api-Secret-Token` را با مقدار `secret_token` خودت مقایسه کن (مقایسهٔ زمان‌ثابت) و درخواست غیرمنطبق را رد کن.
2. بدنهٔ خام را اول بخوان (وب‌هوک‌های امضاشده به raw body حساس‌اند) و بعد JSON را پارس کن.
3. `update_id` را ذخیره کن و پردازش را idempotent نگه دار.
4. سریع `200 OK` بده و کار سنگین را در صف/background انجام بده؛ پاسخ با کد غیر 2xx باعث تلاش دوبارهٔ تلگرام می‌شود.
5. آدرس webhook را قابل حدس نگذار و توکن را در مسیر URL قرار نده.

## وضعیت webhook

`getWebhookInfo` را بزن: `url`، `pending_update_count`، `last_error_date` و `last_error_message` را نشان می‌دهد. اگر `last_error_message` داری (مثلاً خطای گواهی یا 4xx)، همان را رفع کن. برای برگشتن به polling، `deleteWebhook` بزن.

## منابع رسمی

- <https://core.telegram.org/bots/api#getting-updates>
- <https://core.telegram.org/bots/webhooks>
