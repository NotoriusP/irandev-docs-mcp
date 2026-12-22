---
title: معرفی Telegram Bot API (Overview)
topic: overview
keywords:
  - تلگرام
  - telegram
  - bot api
  - ربات
  - botfather
  - token
---

# معرفی Telegram Bot API

## آدرس پایه

`https://api.telegram.org/bot<token>/METHOD_NAME`

- همهٔ درخواست‌ها روی **HTTPS** و با UTF-8 ارسال می‌شوند؛ متدها به بزرگ/کوچکی حروف حساس نیستند.
- متدهای `GET` و `POST` پشتیبانی می‌شوند و پارامترها از طریق query string، `application/x-www-form-urlencoded`، `application/json` یا `multipart/form-data` (برای آپلود فایل) فرستاده می‌شوند.

## ساخت ربات و توکن

1. در تلگرام به `@BotFather` پیام بدهد و `/newbot` را بزن.
2. نام و یوزرنیم ربات را انتخاب کن (یوزرنیم باید به `bot` ختم شود).
3. توکنی شبیه `123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11` می‌گیری. این توکن مثل رمز است: در کد کلاینت، لاگ یا مخزن عمومی نگذار.

## شکل پاسخ

پاسخ همیشه یک JSON است:

```json
{ "ok": true, "result": { } }
{ "ok": false, "error_code": 400, "description": "Bad Request: chat not found" }
```

- `ok` تعیین می‌کند درخواست موفق بوده یا نه؛ نتیجه در `result` است.
- در خطا، `description` توضیح انسانی و `error_code` کد عددی است. مقدار `error_code` ممکن است تغییر کند؛ بر اساس `description` یا `parameters` تصمیم بگیر.
- فیلد اختیاری `parameters` (نوع `ResponseParameters`) می‌تواند مثلاً `retry_after` برای rate limit یا `migrate_to_chat_id` داشته باشد.

## دو روش دریافت پیام‌ها

- **getUpdates (pull):** ربات با long polling خودش پیام‌ها را می‌گیرد. برای توسعه و شروع ساده‌تر است.
- **webhook (push):** تلگرام رویدادها را به URL خودت POST می‌کند. برای production بهتر است (تاپیک `updates-and-webhook`).

این دو روش همزمان کار نمی‌کنند؛ تا وقتی webhook تنظیم شده، `getUpdates` خطا می‌دهد.

## توکن تست

ربات را در یک چت خصوصی با خودت یا گروه تستی امتحان کن؛ برای تست webhook می‌توانی از سرویس‌های تونل موقت استفاده کنی.

## منابع رسمی

- <https://core.telegram.org/bots/api>
- <https://core.telegram.org/bots>
- <https://core.telegram.org/bots/webhooks>
