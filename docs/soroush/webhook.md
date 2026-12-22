---
title: Webhook در سروش‌پلاس (Webhook)
topic: webhook
keywords:
  - webhook
  - setWebhook
  - getWebhookInfo
  - getUpdates
  - secret
---

# Webhook در سروش‌پلاس

## setWebhook

```http
POST https://api.splus.ir/bot<token>/setWebhook
Content-Type: application/json

{ "url": "https://example.com/soroush/webhook" }
```

| پارامتر | توضیح |
| --- | --- |
| `url` | آدرس HTTPS؛ رشتهٔ خالی webhook را حذف می‌کند |
| `certificate` | گواهی کلید عمومی برای self-signed |
| `ip_address` | IP ثابت به‌جای DNS |
| `max_connections` | ۱ تا ۱۰۰ اتصال (پیش‌فرض ۴۰) |
| `allowed_updates` | انواع آپدیت‌ها |
| `drop_pending_updates` | دور ریختن آپدیت‌های معلق |

پاسخ موفق: `True`. هر آپدیت به آدرس تو با یک `POST` و بدنهٔ JSON (شیء `Update`) فرستاده می‌شود؛ اگر پاسخ کد 2xx نباشد، سروش‌پلاس دوباره تلاش می‌کند و بعد از چند بار منصرف می‌شود.

## پورت‌های پشتیبانی‌شده

طبق داک رسمی: **۴۴۳، ۸۰، ۸۸، ۸۴۴۳**.

## نکته‌های امنیتی داک رسمی

- آدرس webhook باید از اینترنت در دسترس باشد.
- مسیر را قابل حدس نگذار؛ مثلاً از یک مقدار تصادفی یا توکن بات در مسیر استفاده کن: `https://example.com/webhook/<BOT_TOKEN>`.
- توکن بات و آدرس کامل webhook را محرمانه نگه دار و در کد عمومی، لاگ یا مخزن عمومی نگذار.

## getWebhookInfo

بدون پارامتر؛ شیء `WebhookInfo` برمی‌گرداند:

| فیلد | معنی |
| --- | --- |
| `url` | آدرس فعلی (خالی اگر تنظیم نشده) |
| `has_custom_certificate` | آیا گواهی سفارشی داده شده |
| `pending_update_count` | تعداد آپدیت‌های منتظر |
| `ip_address` | IP فعلی |
| `last_error_date` / `last_error_message` | آخرین خطای تحویل |
| `max_connections` | سقف اتصال |
| `allowed_updates` | انواع مشترک |

## deleteWebhook

برای برگشت به `getUpdates`: `POST .../deleteWebhook` با `drop_pending_updates` اختیاری. تا وقتی webhook فعال است، `getUpdates` کار نمی‌کند.

## چک‌لیست

1. پاسخ سریع `200` بده و پردازش را در صف انجام بده.
2. `update_id` را ذخیره کن و idempotent پردازش کن.
3. اگر آدرس webhook را کسی می‌داند، درخواست جعلی می‌تواند بفرستد؛ امضای سروش‌پلاس را (اگر ارائه می‌دهد) بررسی کن؛ در غیر این‌صورت مسیر تصادفی + محدودکردن IP‌ها بهترین دفاع است.

## منابع رسمی

- <https://soroushplus.com/p/documents/bot-platform>
