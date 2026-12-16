---
title: دریافت آپدیت‌ها و وبهوک (Updates)
topic: updates-and-webhook
keywords:
  - getUpdates
  - setWebhook
  - deleteWebhook
  - getWebhookInfo
  - update_id
  - long polling
---

# دریافت آپدیت‌ها

دو راه برای گرفتن رویدادها وجود دارد: **getUpdates** (long polling) و **وبهوک**.

آپدیت‌ها تا زمانی که بازو آن‌ها را دریافت نکرده، روی سرور بله می‌مانند. در حال حاضر ۲۰۰۰ پیام آخر به مدت ۲۴ ساعت نگه‌داری می‌شود.

## شیء Update

| فیلد | نوع | توضیح |
| --- | --- | --- |
| `update_id` | Integer | شناسهٔ یکتا و صعودی آپدیت |
| `message` | Message | پیام دریافتی جدید (متن، تصویر، استیکر و...) |
| `edited_message` | Message | نسخهٔ ویرایش‌شدهٔ پیام قبلی |
| `callback_query` | CallbackQuery | کلیک روی دکمهٔ inline |
| `pre_checkout_query` | PreCheckoutQuery | بررسی پرداخت قبل از نهایی‌شدن |

در هر آپدیت حداکثر یکی از این فیلدهای اختیاری پر می‌شود؛ مثلاً همزمان `message` و `callback_query` نمی‌آیند.

## getUpdates (Long Polling)

```http
POST https://tapi.bale.ai/bot<token>/getUpdates
Content-Type: application/json
```

```json
{ "offset": 123456, "limit": 100, "timeout": 30 }
```

| پارامتر | نوع | الزام | توضیح |
| --- | --- | --- | --- |
| `offset` | Integer | خیر | شناسهٔ اولین آپدیت موردنظر؛ معمولاً `update_id` آخرین آپدیت + ۱ |
| `limit` | Integer | خیر | حداکثر تعداد آپدیت، بین ۱ تا ۱۰۰؛ پیش‌فرض ۱۰۰ |
| `timeout` | Integer | خیر | مدت انتظار long polling به ثانیه |

با فراخوانی `getUpdates` با `offset` بزرگ‌تر از `update_id` یک آپدیت، آن آپدیت تاییدشده تلقی می‌شود.

`offset` منفی هم مجاز است و برای خواندن از انتهای صف استفاده می‌شود؛ در این حالت آپدیت‌های قبلی فراموش می‌شوند.

> برای جلوگیری از آپدیت تکراری، مقدار `offset` را بعد از هر پاسخ دوباره حساب کن.

## setWebhook

```http
POST https://tapi.bale.ai/bot<token>/setWebhook
Content-Type: application/json
```

```json
{ "url": "https://example.com/bale-webhook" }
```

| پارامتر | نوع | الزام | توضیح |
| --- | --- | --- | --- |
| `url` | String | بله | آدرس HTTPS برای دریافت آپدیت‌ها؛ رشتهٔ خالی یعنی غیرفعال‌کردن |

وقتی آپدیتی برای بازو باشد، بله یک `POST` با بدنهٔ JSON به آن آدرس می‌فرستد. خروجی موفق `True` است.

> پورت‌های پشتیبانی‌شده برای وبهوک: `443` و `88`.

## deleteWebhook

اگر می‌خواهی به `getUpdates` برگردی، اول وبهوک را با این متد غیرفعال کن.

## getWebhookInfo

وضعیت فعلی وبهوک را برمی‌گرداند؛ اگر بازو روی `getUpdates` باشد، فیلد `url` خالی است.

## نکات

- وبهوک و `getUpdates` را همزمان استفاده نکن.
- برای اطمینان از دریافت همهٔ رویدادها، `update_id` را در دیتابیس ذخیره کن و آپدیت‌های تکراری را نادیده بگیر.

## منابع رسمی

- <https://docs.bale.ai/#getupdates>
