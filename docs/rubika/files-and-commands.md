---
title: فایل، دستورها و مدیریت بات (Files & Commands)
topic: files-and-commands
keywords:
  - getFile
  - sendFile
  - setCommands
  - getMe
  - getChat
  - forwardMessage
  - editMessageText
---

# فایل، دستورها و مدیریت بات

## دریافت اطلاعات بات

```bash
curl -X POST https://botapi.rubika.ir/v3/{token}/getMe
```

خروجی آبجکت `bot` است با نام، نام کاربری و شناسه. برای تست اتصال و صحت توکن از همین استفاده کن.

## اطلاعات چت

```json
{ "chat_id": "{chat_id}" }
```

متد `getChat` آبجکت کامل چت را برمی‌گرداند: شناسه، نام، نوع، تصویر و تنظیمات.

## فایل‌ها

| متد | ورودی | خروجی |
| --- | --- | --- |
| `getFile` | `file_id` | `download_url` |
| `sendFile` | `chat_id`، `file_id` و اختیاری `text` | `message_id` |

چرخهٔ کار: اول فایل را آپلود می‌کنی، `file_id` می‌گیری، بعد با `sendFile` به چت می‌فرستی. برای دانلود، با `getFile` آدرس download را بگیر.

## مدیریت پیام

| متد | کار | ورودی کلیدی |
| --- | --- | --- |
| `forwardMessage` | فوروارد پیام | `from_chat_id`، `message_id`، `to_chat_id` |
| `editMessageText` | ویرایش متن | `chat_id`، `message_id`، `text` |
| `editInlineKeypad` | تغییر دکمه‌های شیشه‌ای | `chat_id`، `message_id`، `inline_keypad` |
| `deleteMessage` | حذف پیام | `chat_id`، `message_id` |

## دستورهای بات (setCommands)

```bash
curl -X POST 'https://botapi.rubika.ir/v3/{token}/setCommands' \
  -H 'Content-Type: application/json' \
  -d '{
    "bot_commands": [
      { "command": "start", "description": "شروع" },
      { "command": "help", "description": "راهنما" }
    ]
  }'
```

## نمونه‌های کاربردی

### ویرایش متن پیام

```json
{ "chat_id": "{chat_id}", "message_id": "{message_id}", "text": "متن جدید" }
```

### فوروارد پیام

```json
{ "from_chat_id": "{chat_id}", "message_id": "{message_id}", "to_chat_id": "{to_chat_id}" }
```

## نکات

- `message_id` را از آپدیت یا خروجی متد ارسال بگیر و ذخیره کن؛ برای ویرایش و حذف لازم است.
- `editMessageText` فقط روی پیام‌هایی کار می‌کند که خود بات فرستاده است.
- `setCommands` را بعد از هر تغییر در بات یک بار صدا بزن تا منوی کاربر به‌روز شود.

## منابع رسمی

- <https://rubika.ir/botapi/methods>
