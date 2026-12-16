---
title: شروع کار با بات روبیکا (Overview)
topic: overview
keywords:
  - روبیکا
  - rubika
  - botapi.rubika.ir
  - BotFather
  - توکن بات
  - v3
---

# شروع کار با بات روبیکا

روبیکا مجموعه‌ای از APIها برای ساخت و مدیریت بات در اختیار توسعه‌دهنده‌ها می‌گذارد.

## مراحل راه‌اندازی

۱. با <https://rubika.ir/BotFather> در روبیکا گفتگو کن و یک بات بساز.
۲. توکنی که می‌گیری را ذخیره کن.
۳. با توکن و نام متد، آدرس زیر را بساز و درخواست را با **POST** بفرست:

```text
https://botapi.rubika.ir/v3/{token}/{method}
```

مثال:

```bash
curl -X POST https://botapi.rubika.ir/v3/{token}/getMe
```

## ساختار کلی درخواست

- همهٔ متدها `POST` هستند.
- پارامترها در بدنهٔ JSON (`Content-Type: application/json`) فرستاده می‌شوند.
- پاسخ‌ها JSON هستند و فیلدهای `status` و `data` دارند.

## دریافت رویدادها

دو روش اصلی وجود دارد:

| روش | مناسب برای | نکته |
| --- | --- | --- |
| `getUpdates` (Long Polling) | پروژه‌های ساده و محیط توسعه | ساده، ولی با تاخیر |
| تنظیم Endpoint (Webhook) | محیط production | آنی، نیازمند دامنهٔ عمومی و HTTPS |

## تاپیک‌ها

| نیاز | تاپیک |
| --- | --- |
| ارسال پیام، دکمه و رسانه | `send-message` |
| دریافت آپدیت‌ها و وبهوک | `updates-and-webhook` |
| فایل، دستورها و مدیریت بات | `files-and-commands` |
| خطاها | `errors` |

## منابع رسمی

- <https://rubika.ir/botapi>
- فهرست متدها: <https://rubika.ir/botapi/methods>
- مدل‌های داده: <https://rubika.ir/botapi/models>
