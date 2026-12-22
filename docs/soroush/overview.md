---
title: معرفی API بات سروش‌پلاس (Overview)
topic: overview
keywords:
  - سروش
  - سروش‌پلاس
  - soroush
  - splus
  - bot api
  - botfather
---

# معرفی API بات سروش‌پلاس

## آدرس پایه

`https://api.splus.ir/bot<token>/METHOD_NAME`

- API روی HTTP است و متدهای `GET` و `POST` را پشتیبانی می‌کند.
- پارامترها از راه query string، `application/x-www-form-urlencoded`، `application/json` (به‌جز آپلود فایل) یا `multipart/form-data` (برای فایل‌ها) ارسال می‌شوند.
- نام متدها به بزرگ/کوچکی حروف حساس نیست و همهٔ درخواست‌ها باید UTF-8 باشند. متدها camelCase هستند: `sendMessage`، `getUpdates`، `getMe`.

## ساخت بات و توکن

1. در `splus.ir/botfather` (مستربات سروش) یک بات بساز.
2. توکنی شبیه `123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11` می‌گیری. توکن را در جای امن نگه دار.

## شکل پاسخ

```json
{ "ok": true, "result": { } }
{ "ok": false, "error_code": 400, "description": "..." }
```

- `ok` موفقیت را می‌گوید و نتیجه در `result` است.
- در خطا، `description` توضیح انسانی و `error_code` کد است؛ ممکن است فیلد اختیاری `parameters` (نوع `ResponseParameters`) هم بیاید.
- `error_code` ممکن است تغییر کند؛ بر اساس `description` تصمیم بگیر.

## سادگی: نزدیک به Bot API تلگرام

ساختار بات سروش‌پلاس شبیه Bot API تلگرام است (شیء `Update`، `Message`، `Chat`، `User`، `getUpdates` و `setWebhook`). کدِ بات تلگرامی معمولاً با تغییر آدرس پایه و توکن قابل انتقال است؛ اما هر متد را با داک سروش‌پلاس (تاپیک `bot-methods`) تطبیق بده، چون همهٔ متدهای تلگرام پشتیبانی نمی‌شوند.

## تفاوت کلیدی با تلگرام

- ساختار `Message` با فیلد `message_id` (عدد) برای شناسهٔ پیام در چت.
- `chat.id` و `from.id` می‌توانند از ۳۲ بیت بزرگ‌تر باشند؛ داک رسمی ذخیره با int64 یا double در JS را امن می‌داند اما `number` معمولی JS دقت را فقط تا ۵۳ بیت دارد؛ در صورت شک، رشته یا BigInt را ترجیح بده.
- `update_id` ممکن است بعد از یک هفته سکوت تصادفی شود؛ برای idempotency به محتوای آپدیت هم تکیه کن.

## منابع رسمی

- <https://soroushplus.com/p/documents/bot-platform>
- <https://splus.ir/botfather>
