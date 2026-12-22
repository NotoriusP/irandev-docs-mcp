---
title: دریافت رویدادها در لحظه (Events)
topic: events
keywords:
  - events
  - webhook
  - subscription
  - NEW_MESSAGE_ON_POST
  - PAYMENT_TRANSACTION
  - رویداد
---

# دریافت رویدادها در لحظه

سرویس رویدادها (نسخهٔ آزمایشی؛ ممکن است تغییر backward-incompatible داشته باشد) با subscription + webhook کار می‌کند: برای رویدادی مشترک می‌شوی و هر بار رخ دهد، کنار به آدرس دریافت رویداد تو POST می‌کند.

> برای دریافت رویدادها باید در پنل کنار یک آدرس دریافت رویداد معتبر تنظیم کنی.

## درخواست گوش دادن

```http
POST https://open-api.divar.ir/v1/open-platform/events/subscriptions
Content-Type: application/json
x-api-key: {{apikey}}
Authorization: Bearer {{access_token}}

{
  "event_type": "NEW_MESSAGE_ON_POST",
  "event_resource_id": "gZd7omnS",
  "metadata": { "key": "value" }
}
```

- کلید باید دسترسی `EVENTS_REGISTER_SUBSCRIPTION` داشته باشد (این یک دسترسی OAuth نیست).
- توکن کاربر هم باید scope متناظر آن رویداد را داشته باشد.
- subscription به اعتبار توکن بسته است؛ بعد از رفرش توکن، دوباره درخواست بده.

## انواع رویداد

| نوع | scope لازم | توضیح |
| --- | --- | --- |
| `NEW_MESSAGE_ON_POST` | `CHAT_POST_CONVERSATIONS_READ.{{post_token}}` یا `CHAT_SUPPLIER_ALL_CONVERSATIONS_READ` | پیام جدید روی چت یک آگهی یا همهٔ آگهی‌های یک فرد |
| `NEW_CHATBOT_MESSAGE` | — | پیام کاربر به چت‌بات |
| `USER_ACCESS_REVOCATION` | `NOTIFICATION_ACCESS_REVOCATION` + `USER_ID` | کاربر دسترسی برنامه را حذف کرد |
| `POST_UPDATE` | `USER_POSTS_GET` | تغییر آگهی |
| `PAYMENT_TRANSACTION` | — | تغییر تراکنش |

## درخواست ورودی از سمت دیوار

```
POST https://{{new_events_url}}
Authorization: {{identification_key}}
Content-Type: application/json

{
  "type": "NEW_MESSAGE",
  "metadata": { "key": "value" },
  "new_message": { "id": "...", "conversation": { ... }, "sender": { ... }, "type": "TEXT", "sent_at": 1729429926140000, "text": "Hello!" }
}
```

- **اول هدر `Authorization` را با مقدار شناسایی‌ای که در پنل تنظیم کردی مقایسه کن** و درخواست غیرمنطبق را رد کن.
- `type` یکی از `NEW_MESSAGE`، `NEW_CHATBOT_MESSAGE`، `USER_ACCESS_REVOCATION`، `POST_UPDATE`، `PAYMENT_TRANSACTION` است.
- `sent_at` میکروثانیه است؛ قبل از تبدیل به تاریخ بر ۱۰۰۰ تقسیم کن (اگر میلی‌ثانیه می‌خواهی).

## IPهای خروجی دیوار

اگر IP را محدود می‌کنی: `78.111.6.41`، `78.111.6.42`، `78.111.6.43`، `31.214.250.128/27` (ممکن است تغییر کند).

## چک‌لیست

1. پاسخ سریع `200` بده و پردازش را در صف انجام بده.
2. id رویداد را ذخیره کن و پردازش را idempotent بنویس (رویداد تکراری می‌آید).
3. هدر Authorization را زمان‌ثابت مقایسه کن.
4. subscription را بعد از رفرش توکن تمدید کن.

## منابع رسمی

- <https://divar-ir.github.io/kenar-docs/events/>
